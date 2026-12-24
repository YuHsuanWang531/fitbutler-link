"use client"

import { useRef, useState } from "react"
import { Camera, Image as ImageIcon, Trash2 } from "lucide-react"

import { cn } from "@/lib/utils"
import { Toast } from "@/components/booking/toast"
import { DatePicker } from "@/components/ui/date-picker"
import { DropdownSelect } from "@/components/ui/dropdown-select"
import { MemberMain } from "@/components/member/member-main"
import { MemberPageHeader } from "@/components/member/member-page-header"
import { Popup } from "@/components/member/venue-pill"
import { isPhone } from "@/lib/contract-profile"
import { isEmail } from "@/lib/invoice-setting"
import { saveProfile, useProfile, type MeProfile } from "@/lib/mock-me"

type Key = keyof MeProfile

const PHONE_CODES = ["+886", "+852", "+853", "+86", "+81", "+82", "+65", "+60", "+1"].map((c) => ({
  value: c,
  label: c,
}))

/** Required fields' checks (null = fine); the optional ones are checked only when filled. */
const CHECKS: Partial<Record<Key, (v: string) => string | null>> = {
  familyName: (v) => (v.trim() ? null : "請輸入姓氏"),
  givenName: (v) => (v.trim() ? null : "請輸入名字"),
  phone: (v) => (isPhone(v) ? null : "請輸入正確的手機號碼"),
  email: (v) => (isEmail(v) ? null : "請輸入正確的電子信箱"),
  birthday: (v) => (v ? null : "請選擇生日"),
  height: (v) => (!v || (Number(v) > 0 && Number(v) < 300) ? null : "請輸入正確的身高"),
  weight: (v) => (!v || (Number(v) > 0 && Number(v) < 500) ? null : "請輸入正確的體重"),
  emergencyPhone: (v) => (!v || isPhone(v) ? null : "請輸入正確的手機號碼"),
}

const INPUT =
  "h-11 w-full min-w-0 rounded-[10px] border bg-white px-4 text-sm outline-none placeholder:text-muted-foreground focus:border-black"

const pad = (n: number) => String(n).padStart(2, "0")
const yearsAgo = (years: number) => {
  const d = new Date()
  return `${d.getFullYear() - years}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/**
 * 編輯個人檔案 (Figma 2575:34003): 基本資料 (大頭照, 姓氏／名字, 手機號碼, 電子信箱, 性別, 生日, 身高／體重) and
 * 緊急聯絡人資訊 (姓名／關係, 手機號碼). 儲存 in the header checks the fields and saves them (mock 更新個人資料 API).
 */
export function ProfileForm() {
  const saved = useProfile()
  const [form, setForm] = useState<MeProfile>(saved)
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({})
  const [toast, setToast] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const dirty = JSON.stringify(form) !== JSON.stringify(saved)

  const set = <K extends Key>(key: K, value: MeProfile[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const save = async () => {
    const found = Object.fromEntries(
      (Object.keys(CHECKS) as Key[]).flatMap((k) => {
        const error = CHECKS[k]!(String(form[k] ?? ""))
        return error ? [[k, error]] : []
      })
    ) as Partial<Record<Key, string>>
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      document.getElementById(`me-profile-${first}`)?.focus()
      return
    }
    await saveProfile({ ...form, familyName: form.familyName.trim(), givenName: form.givenName.trim() })
    window.clearTimeout(timer.current)
    setToast(true)
    timer.current = window.setTimeout(() => setToast(false), 2000)
  }

  const error = (key: Key) =>
    errors[key] && (
      <p id={`me-profile-${key}-error`} className="text-sm leading-5 text-destructive">
        {errors[key]}
      </p>
    )
  const inputProps = (key: Key) => ({
    id: `me-profile-${key}`,
    value: String(form[key] ?? ""),
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(key, e.target.value as never),
    "aria-invalid": !!errors[key],
    "aria-describedby": errors[key] ? `me-profile-${key}-error` : undefined,
    className: cn(INPUT, errors[key] ? "border-destructive" : "border-neutral-200"),
  })

  return (
    <>
      <MemberPageHeader
        title="編輯個人檔案"
        fallbackHref="/me"
        action={
          <button
            type="button"
            onClick={save}
            disabled={!dirty}
            className="text-sm leading-5 font-medium disabled:text-neutral-400"
          >
            儲存
          </button>
        }
      />
      <MemberMain className="pb-[env(safe-area-inset-bottom)] md:pb-0">
        <div className="flex flex-col gap-6 p-4 lg:px-6">
          <h2 className="text-lg leading-7 font-medium">基本資料</h2>

          <AvatarUpload value={form.avatar} onChange={(v) => set("avatar", v)} />

          <div className="grid grid-cols-2 gap-2">
            <Field label="姓氏" htmlFor="me-profile-familyName" required>
              <input autoComplete="family-name" {...inputProps("familyName")} />
              {error("familyName")}
            </Field>
            <Field label="名字" htmlFor="me-profile-givenName" required>
              <input autoComplete="given-name" {...inputProps("givenName")} />
              {error("givenName")}
            </Field>
          </div>

          <Field label="手機號碼" htmlFor="me-profile-phone" required>
            <PhoneInput
              code={form.phoneCode}
              onCodeChange={(v) => set("phoneCode", v)}
              input={<input type="tel" inputMode="tel" autoComplete="tel-national" {...inputProps("phone")} />}
            />
            {error("phone")}
          </Field>

          <Field label="電子信箱" htmlFor="me-profile-email" required>
            <input type="email" inputMode="email" autoComplete="email" {...inputProps("email")} />
            {error("email")}
          </Field>

          <Field label="性別" required group>
            <div role="radiogroup" aria-label="性別" className="flex h-11 rounded-[10px] bg-secondary p-1">
              {(
                [
                  ["male", "生理男"],
                  ["female", "生理女"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={form.gender === value}
                  onClick={() => set("gender", value)}
                  className={cn(
                    "flex-1 rounded-[6px] px-2.5 text-sm",
                    form.gender === value && "bg-white drop-shadow-[0_3px_4px_rgba(0,0,0,0.12)]"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </Field>

          <Field label="生日" htmlFor="me-profile-birthday" required>
            <DatePicker
              id="me-profile-birthday"
              value={form.birthday || null}
              onChange={(v) => set("birthday", v)}
              min={yearsAgo(100)}
              max={yearsAgo(3)}
              format={(d) => d}
              invalid={!!errors.birthday}
            />
            {error("birthday")}
          </Field>

          <div className="grid grid-cols-2 gap-2">
            <Field label="身高" htmlFor="me-profile-height">
              <input type="number" inputMode="decimal" placeholder="請輸入" {...inputProps("height")} />
              {error("height")}
            </Field>
            <Field label="體重" htmlFor="me-profile-weight">
              <input type="number" inputMode="decimal" placeholder="請輸入" {...inputProps("weight")} />
              {error("weight")}
            </Field>
          </div>

          <h2 className="text-lg leading-7 font-medium">緊急聯絡人資訊</h2>

          <div className="grid grid-cols-2 gap-2">
            <Field label="姓名" htmlFor="me-profile-emergencyName">
              <input autoComplete="off" placeholder="請輸入" {...inputProps("emergencyName")} />
            </Field>
            <Field label="關係" htmlFor="me-profile-emergencyRelation">
              <input autoComplete="off" placeholder="請輸入" {...inputProps("emergencyRelation")} />
            </Field>
          </div>

          <Field label="手機號碼" htmlFor="me-profile-emergencyPhone">
            <PhoneInput
              code={form.emergencyPhoneCode}
              onCodeChange={(v) => set("emergencyPhoneCode", v)}
              input={
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="off"
                  placeholder="請輸入"
                  {...inputProps("emergencyPhone")}
                />
              }
            />
            {error("emergencyPhone")}
          </Field>
        </div>
      </MemberMain>
      <Toast message="已儲存" visible={toast} />
    </>
  )
}

/** 14px medium label (a red * when required), 4px above the control. */
function Field({
  label,
  htmlFor,
  required,
  group,
  children,
}: {
  label: string
  htmlFor?: string
  required?: boolean
  group?: boolean
  children: React.ReactNode
}) {
  const Label = group ? "p" : "label"
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <Label {...(!group && { htmlFor })} className="text-sm leading-5 font-medium">
        {label}
        {required && (
          <span className="text-destructive" aria-hidden>
            *
          </span>
        )}
      </Label>
      {children}
    </div>
  )
}

/** 國碼 dropdown, then the number. */
function PhoneInput({
  code,
  onCodeChange,
  input,
}: {
  code: string
  onCodeChange(value: string): void
  input: React.ReactNode
}) {
  return (
    <div className="flex gap-2">
      <DropdownSelect
        label="國碼"
        options={PHONE_CODES}
        value={code}
        onChange={onCodeChange}
        className="w-auto shrink-0 gap-4"
      />
      <div className="min-w-0 flex-1">{input}</div>
    </div>
  )
}

/**
 * 大頭照: tap the photo (a camera badge on its corner) to open 更換大頭照 — 拍照 (the front camera on phones),
 * 從相簿選擇, and 移除照片 once there is one. A bottom sheet on phones, a dialog from md up.
 */
function AvatarUpload({ value, onChange }: { value: string | null; onChange(value: string | null): void }) {
  const [open, setOpen] = useState(false)
  const camera = useRef<HTMLInputElement>(null)
  const library = useRef<HTMLInputElement>(null)
  // The inputs live outside the sheet, so they're still there when the picker returns after the sheet closed.
  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) onChange(URL.createObjectURL(file))
    e.target.value = ""
  }
  const choose = (input: React.RefObject<HTMLInputElement | null>) => {
    input.current?.click()
    setOpen(false)
  }
  return (
    <>
      <button
        id="me-profile-avatar"
        type="button"
        onClick={() => setOpen(true)}
        aria-label="更換大頭照"
        className="relative size-16 shrink-0 self-start rounded-full outline-offset-2"
      >
        {/* A local blob preview or the placeholder SVG, so a plain img. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={value ?? "/images/me/avatar-placeholder.svg"}
          alt=""
          width={64}
          height={64}
          className="size-16 rounded-full object-cover"
        />
        <span
          aria-hidden
          className="absolute -right-0.5 -bottom-0.5 flex size-6 items-center justify-center rounded-full border-2 border-white bg-black text-white"
        >
          <Camera className="size-3.5" strokeWidth={2} />
        </span>
      </button>
      <input
        ref={camera}
        type="file"
        accept="image/*"
        capture="user"
        className="sr-only"
        tabIndex={-1}
        onChange={pick}
      />
      <input ref={library} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={pick} />
      <Popup open={open} onOpenChange={setOpen} title="更換大頭照">
        <div className="flex flex-col divide-y divide-neutral-200 overflow-hidden rounded-[10px] border border-neutral-200">
          <button type="button" onClick={() => choose(camera)} className={MENU_ROW}>
            <Camera aria-hidden className="size-5" strokeWidth={1.5} />
            拍照
          </button>
          <button type="button" onClick={() => choose(library)} className={MENU_ROW}>
            <ImageIcon aria-hidden className="size-5" strokeWidth={1.5} />
            從相簿選擇
          </button>
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange(null)
                setOpen(false)
              }}
              className={cn(MENU_ROW, "text-destructive")}
            >
              <Trash2 aria-hidden className="size-5" strokeWidth={1.5} />
              移除照片
            </button>
          )}
        </div>
      </Popup>
    </>
  )
}

const MENU_ROW = "flex h-11 items-center gap-3 px-4 text-left text-sm hover:bg-neutral-50"

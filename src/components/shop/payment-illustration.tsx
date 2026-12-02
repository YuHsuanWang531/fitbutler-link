/**
 * 交易結果 illustration: a tilted phone at checkout for 線上支付 (儲值金: a wallet; 免費: a membership card) on a soft grey disc, with a green ✓
 * badge on success, a red ✕ on failure or a spinning badge while 處理付款中, and a few sparkles when it went through.
 */
export function PaymentIllustration({
  kind,
  state,
}: {
  kind: "online" | "wallet" | "member"
  state: "pending" | "success" | "fail"
}) {
  const success = state === "success"
  return (
    <svg viewBox="0 0 200 150" aria-hidden="true" className="h-[150px] w-[200px]">
      <circle cx="100" cy="78" r="64" fill="#f5f5f5" />

      {kind === "online" ? (
        // 線上支付 (信用卡／Apple Pay／LINE Pay): a phone with a big $ (amount and pay button below), so no one
        // payment tool stands for all of them.
        <g transform="rotate(-8 94 80)">
          <rect x="62" y="24" width="64" height="112" rx="12" fill="#171717" />
          <rect x="67" y="32" width="54" height="96" rx="7" fill="#262626" />
          <rect x="84" y="36" width="20" height="4" rx="2" fill="#171717" />
          <circle cx="94" cy="66" r="15" fill="#d4d4d4" />
          <path
            d="M99 59.5c-1.5-1.6-3.3-2.2-5-2.2-3 0-5 1.5-5 3.8 0 5.4 10.5 3 10.5 8.6 0 2.4-2.2 3.9-5.3 3.9-2 0-4-.8-5.4-2.4M94 54.5v3M94 73.5v3"
            fill="none"
            stroke="#171717"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <rect x="78" y="88" width="32" height="5" rx="2.5" fill="#fff" fillOpacity="0.35" />
          <rect x="74" y="108" width="40" height="12" rx="4" fill="#d4d4d4" />
        </g>
      ) : kind === "member" ? (
        // 免費: a membership card (avatar + info lines), matching the 查看會籍 button.
        <g transform="rotate(-6 96 78)">
          <rect x="40" y="42" width="112" height="72" rx="10" fill="#171717" />
          <circle cx="66" cy="70" r="12" fill="#d4d4d4" />
          <path d="M50 98c2-10 30-10 32 0" fill="#d4d4d4" />
          <rect x="92" y="60" width="46" height="7" rx="2" fill="#fff" fillOpacity="0.7" />
          <rect x="92" y="74" width="34" height="5" rx="1.5" fill="#fff" fillOpacity="0.35" />
          <rect x="92" y="85" width="40" height="5" rx="1.5" fill="#fff" fillOpacity="0.35" />
        </g>
      ) : (
        <g>
          <rect x="44" y="46" width="104" height="70" rx="12" fill="#171717" />
          <path d="M56 46l52-18a6 6 0 0 1 7.6 3.8L120 46z" fill="#404040" />
          <rect x="112" y="68" width="40" height="26" rx="8" fill="#262626" stroke="#404040" />
          <circle cx="126" cy="81" r="4.5" fill="#d4d4d4" />
        </g>
      )}

      {state === "pending" ? (
        // 處理付款中: a white badge with a spinning arc.
        <g>
          <circle cx="146" cy="108" r="22" fill="#fff" stroke="#fff" strokeWidth="4" />
          <circle cx="146" cy="108" r="22" fill="none" stroke="#e5e5e5" strokeWidth="1" />
          <circle cx="146" cy="108" r="11" fill="none" stroke="#e5e5e5" strokeWidth="3.5" />
          <path d="M146 97a11 11 0 0 1 11 11" fill="none" stroke="#171717" strokeWidth="3.5" strokeLinecap="round">
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 146 108"
              to="360 146 108"
              dur="0.9s"
              repeatCount="indefinite"
            />
          </path>
        </g>
      ) : (
        <>
          <circle cx="146" cy="108" r="22" fill={success ? "#16a34a" : "#dc2626"} stroke="#fff" strokeWidth="4" />
          {success ? (
            <path
              d="M136 108.5l7 7 13-14"
              fill="none"
              stroke="#fff"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <path d="M139 101l14 14M153 101l-14 14" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
          )}
        </>
      )}

      {success && (
        <g fill="#a3a3a3">
          <path d="M30 34l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
          <path d="M168 30l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" />
          <circle cx="178" cy="70" r="2.5" />
          <circle cx="22" cy="104" r="2" />
        </g>
      )}
    </svg>
  )
}

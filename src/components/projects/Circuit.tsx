export function Circuit() {
  return <svg className="circuit" viewBox="0 0 1440 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g className="circuit-parallax" fill="none" stroke="#8FA8D6" strokeWidth="1.3">
      <path className="circuit-line" pathLength="1" d="M0 110h155l55 55h125l48 48h95" />
      <path className="circuit-line" pathLength="1" d="M0 145h118l65 65h120l58 58h100" />
      <path className="circuit-line" pathLength="1" d="M0 530h130l65-65h112l53-53h110" />
      <path className="circuit-line" pathLength="1" d="M0 575h158l55-55h112l62-62h82" />
      <path className="circuit-line" pathLength="1" d="M1440 105h-145l-54 54h-112l-52 52h-90" />
      <path className="circuit-line" pathLength="1" d="M1440 151h-117l-64 64h-109l-53 53h-96" />
      <path className="circuit-line" pathLength="1" d="M1440 540h-135l-61-61h-114l-55-55h-90" />
      <path className="circuit-line" pathLength="1" d="M1440 584h-158l-60-60h-109l-65-65h-70" />
      {[[478,213],[461,268],[470,412],[469,458],[987,211],[1001,268],[985,424],[978,459]].map(([x,y]) =>
        <circle key={x + "-" + y} className="circuit-node" cx={x} cy={y} r="4" fill="#8FA8D6" />
      )}
    </g>
  </svg>;
}

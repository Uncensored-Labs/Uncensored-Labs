export function NetworkBackground() {
  return (
    <div className="ul-field" aria-hidden="true">
      <svg width="100%" height="100%" viewBox="0 0 1440 950" preserveAspectRatio="none" fill="none">
        <defs>
          <linearGradient id="ul-silk" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop stopColor="#f7faff" stopOpacity=".55"/>
            <stop offset=".22" stopColor="#a9b5ca" stopOpacity=".2"/>
            <stop offset=".49" stopColor="#767b89" stopOpacity=".01"/>
            <stop offset=".77" stopColor="#b6c1d2" stopOpacity=".15"/>
            <stop offset="1" stopColor="#fff" stopOpacity=".54"/>
          </linearGradient>
        </defs>
        <g stroke="url(#ul-silk)" strokeWidth=".8">
          {Array.from({length:64},(_,i)=>{
            const t=i/63;
            return <path key={i} opacity={0.26+0.65*Math.pow(Math.cos(t*4),6)}
              d={`M -80 ${80+t*570} C ${200+t*150} ${110+t*20}, ${200+t*60} ${650-t*330}, 692 ${540+t*115} S 1110 ${90+360*t}, 1530 ${80+t*420}`}/>;
          })}
        </g>
        <path d="M-80 98 C205 110 202 640 692 544 S1110 101 1530 93" stroke="#ff8c44" strokeWidth="1" opacity=".48"/>
      </svg>
    </div>
  );
}

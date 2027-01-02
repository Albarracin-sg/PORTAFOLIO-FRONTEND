// The turntable stays still while the two hands work independently.
export function MixingDesk(){
  return (
    <svg className="mixing-desk" viewBox="35 22 350 316" aria-hidden="true"
      fill="var(--paper)" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M172 192Q184 171 198 169L220 158Q237 147 266 149C294 149 352 175 361 197Q366 212 339 216L314 232 176 211Z"/>
      <g className="dj-head">
        <path d="M174 112C166 90 176 62 201 57Q234 49 247 87L257 114Q264 121 273 127L277 144Q292 145 291 154Q260 143 251 155Q246 159 250 173L224 161 217 147Q209 166 180 134L177 149 191 145 176 149Z"/>
        <path d="M177 85Q211 72 246 87Q261 99 267 116L233 129Q231 102 216 80"/>
        <path d="M177 85Q211 72 246 87M186 73l3 1m7-6 3 1m9-3 3 1m10 1 3 1m8 5 3 1m-32-1 3 1m8-2 3 1M173 105l6-1m14-9 7-2M187 120l-3 8 9 2m-8-16 10-4 28-12m30 24q17 10-3 23" fill="none"/>
        <g fill="currentColor">
          <circle cx="177" cy="120" r="8"/><circle cx="203" cy="110" r="8"/>
        </g>
        <path d="M196 141q3-7 9-2-3 6-9 2Z" strokeWidth="2"/>
      </g>
      <path d="M217 177Q208 191 216 211L182 207 132 202 127 181Q155 169 178 176Q190 178 204 165" stroke="none"/>
      <path d="M216 177Q208 191 216 211L132 202 127 181Q155 169 178 176Q190 178 204 165M139 179q8 10 5 22" fill="none"/>
      <g strokeWidth="2.6">
        <path d="M72 243 190 205 350 233 350 259 285 311 72 265Z"/>
        <path d="M72 243 285 288 350 233M285 288v23M62 256l10 2M63 226l70-20 24 2-75 22Z"/>
        <path d="M101 241l2 .4m9 2 2 .4m10 2 2 .4m-21-10 2 .4m10 2 2 .4m9 2 2 .4M315 236l8-7 16 3-8 7Z"/>
      </g>
      <g transform="translate(217 236) scale(1 .36)">
        <circle r="75" fill="currentColor"/>
        <g className="dj-disc" stroke="var(--paper)">
          <circle r="15" strokeWidth="1"/>
          <path d="M23 0H63M-55 -27A62 62 0 0 1 -24 -57M42 32A53 53 0 0 1 4 53" strokeWidth="4" fill="none"/>
        </g>
      </g>
      <path d="M215 235v-4M307 220Q295 185 268 217M303 203l12-10" fill="none"/>
      <g className="dj-fader">
        <path d="M99 211v10l17-4v-13Z" fill="currentColor"/>
        <path d="M132 181Q119 181 116 173Q112 167 105 174Q98 169 92 180Q86 190 72 193Q60 195 70 202Q71 211 93 206Q100 222 113 208Q125 211 129 201Q146 196 132 181Z"/>
        <path d="M71 202Q73 197 82 195Q90 193 96 180M93 206Q89 199 98 192L104 175M113 208Q119 196 116 188L122 187" fill="none"/>
      </g>
      <path d="M313 220Q288 207 275 198Q294 189 318 184L342 203Z" stroke="none"/>
      <g className="dj-hand">
        <path d="M298 216Q282 190 257 200Q247 204 231 209Q216 212 225 222L237 223Q239 231 249 229Q260 241 279 219Q292 221 298 216Z"/>
        <path d="M233 223C246 224 242 211 263 204M248 229C259 227 255 214 271 210M277 220l4-5" fill="none"/>
      </g>
      <path d="M315 228Q306 204 293 206Q318 193 332 196M309 223l-10-13" fill="none"/>
    </svg>
  );
}

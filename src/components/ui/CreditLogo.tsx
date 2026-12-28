/** Logo of ashrafchihab.com, unchanged. It draws itself when the footer arrives; on hover a line traces it (.ac in globals.css). */
export default function CreditLogo() {
  return (
    <svg className="ac" viewBox="76 110 238 152" role="img" aria-label="Ashraf Chihab">
      <linearGradient id="ac" x1="84" y1="186" x2="306" y2="186" gradientUnits="userSpaceOnUse">
        <stop stopColor="#2563eb" />
        <stop offset=".5" stopColor="#3b82f6" />
        <stop offset="1" stopColor="#22d3ee" />
      </linearGradient>
      <path pathLength={1} d="M 99 252 C 91 255 84 248 84 239 C 84 236 85 233 87 230 L 143 125 C 147 117 157 116 162 125 L 177 154 C 183 165 176 177 165 185 L 151 160 L 127 210 L 169 192 C 181 184 185 173 190 160 C 202 133 222 119 247 119 C 269 118 289 127 303 143 C 308 149 306 158 300 162 C 295 166 289 164 284 159 C 273 149 262 144 250 145 C 231 145 217 157 208 179 C 200 200 187 214 168 223 Z" />
      <path pathLength={1} d="M 194 216 L 210 197 C 219 215 232 225 249 225 C 265 225 277 216 289 207 C 295 202 303 207 305 214 C 308 222 301 229 295 235 C 283 246 269 253 253 253 C 230 253 211 244 199 229 C 196 225 194 220 194 216 Z" />
    </svg>
  );
}

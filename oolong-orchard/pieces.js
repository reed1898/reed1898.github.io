// Reusable, outline-free pieces. The large shapes carry the colour, with a few
// shorter strokes in each shape for the split leaves, plumage and woven bamboo.
(() => {
  const wash = (name, a, b) =>
    `<linearGradient id="${name}" x1=".25" y1="0" x2=".72" y2="1">
       <stop stop-color="#${a}"/><stop offset="1" stop-color="#${b}"/>
     </linearGradient>`;

  document.querySelector('#ink').innerHTML = `<defs>
    ${wash('shoot','a5c948','438729')}
    ${wash('leaf','7cb838','227043')}
    ${wash('petal','ff9990','d34250')}
    ${wash('dew','64c6d7','2672b7')}
    ${wash('wing','455b6e','283344')}
    ${wash('bamboo','f2c04e','c57b24')}
    ${wash('redClay','d26739','933827')}
    ${wash('breeze','32b8a2','087169')}
    ${wash('lilac','91a4d9','5663a6')}
    ${wash('amethyst','9a6dba','523278')}

    <symbol id="bud" viewBox="0 0 64 64">
      <path fill="url(#shoot)" d="M30 35C19 27 22 13 37 2C38 14 40 23 30 35"/>
      <path fill="#749c2d" d="M29 32Q28 20 35 9Q31 20 31 32"/>
      <path fill="url(#leaf)" d="M25 49C14 48 11 42 8 36L9 35C4 33 5 26 2 20C18 21 31 29 25 49"/>
      <path fill="#347941" d="M25 49C17 47 11 43 8 36L9 35Q6 34 4 25Q16 34 25 49"/>
      <path fill="url(#leaf)" d="M28 43Q26 19 47 14L46 16Q52 12 63 11Q59 16 57 23L55 23L55 26C50 39 43 44 28 43"/>
      <path fill="#247747" d="M31 43Q47 28 61 14L57 23L55 23L55 26C50 39 43 44 31 43"/>
      <path fill="#206647" d="M21 60Q28 34 48 24Q32 37 25 62ZM25 48Q18 34 10 28Q18 32 26 43"/>
      <path fill="#e2ef9f" d="M27 48Q34 33 55 19Q39 33 27 48M23 44L12 30Q19 35 23 44"/>
    </symbol>

    <symbol id="flower" viewBox="0 0 64 64">
      <path fill="#e86061" d="M34 36C17 31 10 8 25 5Q39 1 42 11Q47 22 34 36"/>
      <path fill="url(#petal)" d="M33 32C33 10 53 9 58 20Q64 25 58 34C51 41 42 36 33 32"/>
      <path fill="#cf3f4e" d="M32 30C50 27 63 41 52 51Q47 59 37 56Q29 53 32 30"/>
      <path fill="url(#petal)" d="M35 31C44 49 32 65 20 59Q7 57 9 43Q11 33 35 31"/>
      <path fill="#fa817d" d="M33 32Q16 47 6 37C-1 31 3 23 5 20C11 9 26 16 33 32"/>
      <path fill="#f79788" d="M24 22C22 10 30 6 34 16L34 28Q37 20 47 21L35 32Z"/>
      <path fill="#bd3543" d="M33 33L43 43L33 39L28 54Q29 46 26 39L14 41L24 33L13 24L27 29L28 17Z"/>
      <path fill="#ffbd4c" d="M22 32Q21 25 29 23Q38 22 42 28Q44 39 35 41Q25 45 22 32"/>
      <g fill="#fff2ac">
        <circle cx="32" cy="27" r="3"/><circle cx="26" cy="33" r="2.7"/>
        <circle cx="36" cy="35" r="3.2"/><circle cx="40" cy="30" r="1.8"/>
        <circle cx="30" cy="38" r="1.6"/>
      </g>
    </symbol>

    <symbol id="drop" viewBox="0 0 64 64">
      <path fill="url(#dew)" d="M36 2C31 12 9 21 9 39C9 52 19 61 32 61C49 61 61 45 52 30Q39 12 36 2"/>
      <path fill="#155996" opacity=".62" d="M13 49C23 58 45 56 51 29Q63 49 40 59Q24 66 13 49"/>
      <path fill="#a6ebeb" d="M14 41C12 29 24 20 31 14Q20 26 19 40Z"/>
      <path fill="#f6fff3" d="M25 18Q25 30 35 31Q26 32 25 44Q23 33 15 31Q24 29 25 18"/>
      <path fill="#84d9e8" d="M26 50Q39 50 45 39C44 48 36 53 26 50"/>
    </symbol>

    <symbol id="basket" viewBox="0 0 64 64">
      <g transform="rotate(-7 32 32)">
        <path fill="none" stroke="#aa611f" stroke-width="5.5" d="M14 27C14 -1 50 -1 50 27"/>
        <path fill="#90511c" d="M4 23Q30 13 60 23L56 31H7Z"/>
        <path fill="#659038" d="M14 26Q11 20 10 17Q19 15 26 23Q28 15 38 13L37 22Q44 15 56 17L49 27Z"/>
        <path fill="url(#bamboo)" d="M6 24Q30 30 58 24L52 51Q50 60 33 60Q14 60 12 53Z"/>
        <path fill="#b16c20" d="M50 29L58 24L52 51Q49 60 33 60Q14 60 12 53Q45 58 50 29"/>
        <path fill="none" stroke="#a76024" stroke-width="3.2"
          d="M11 37Q31 44 54 37M14 47Q35 53 51 47M19 29L24 56M45 30L40 56"/>
        <path fill="none" stroke="#f9d06a" stroke-width="4.5" d="M17 35L23 36M30 44L36 44M41 35L47 34"/>
        <path fill="#a65d1b" d="M3 22Q32 27 61 22L60 30Q34 35 4 30Z"/>
        <path fill="#f3b640" d="M3 22Q32 26 61 22L60 27Q29 32 4 27Z"/>
      </g>
    </symbol>

    <symbol id="pot" viewBox="0 0 64 64">
      <path fill="none" stroke="#883727" stroke-width="6" d="M42 27C65 13 66 44 43 44"/>
      <path fill="#853425" d="M18 49H43V56Q27 59 18 56Z"/>
      <path fill="url(#redClay)" d="M13 32C16 18 45 16 49 30Q57 51 33 54Q14 55 11 44Q5 43 4 33L0 24L11 25Q10 29 13 32"/>
      <path fill="#8d3227" d="M11 44Q31 59 50 36Q54 52 32 54Q13 55 11 44"/>
      <path fill="#9a3b21" d="M12 23Q26 18 48 22L44 25H15Z"/>
      <path fill="#c4532e" d="M11 22Q18 14 28 14L26 10Q25 6 32 7Q38 8 35 11L33 14Q42 14 49 22Q26 24 11 22"/>
      <path fill="#e98a52" d="M15 21Q19 17 29 16L25 20ZM16 36Q17 27 26 28Q20 32 19 37Z"/>
      <path fill="#f6d39d" d="M34 43Q23 41 25 33Q35 34 34 43Q33 31 44 30Q43 40 34 43"/>
    </symbol>

    <symbol id="bird" viewBox="0 0 64 64">
      <path fill="#293843" d="M35 42L63 29L58 39L63 41Q53 48 44 49M23 49L30 59H17L22 56L20 49M33 49L41 59H30L34 56L29 50"/>
      <path fill="url(#wing)" d="M8 33C5 18 15 8 23 9L20 4L31 8L35 4Q36 9 40 12Q52 18 49 39C48 62 9 59 8 33"/>
      <path fill="#eeb347" d="M9 28Q35 27 49 40Q50 55 30 55Q13 55 9 35"/>
      <path fill="#fffcdf" d="M11 25C21 14 36 19 37 29Q33 37 16 36Q10 34 11 25"/>
      <path fill="#d4752c" d="M12 24L0 29L12 32"/>
      <ellipse cx="21" cy="26" rx="5.2" ry="5.5" fill="#13252a"/>
      <circle cx="22.5" cy="24" r="1.8" fill="white"/>
      <path fill="#dc8048" d="M26 31Q29 26 35 30Q33 35 26 31"/>
      <path fill="#fff1bd" d="M13 38Q20 44 37 47L38 51Q21 56 13 38"/>
      <path fill="#3a5168" d="M32 33Q42 25 54 44Q38 51 32 33"/>
      <path fill="#879fa5" d="M33 33Q41 28 48 39Q42 39 33 33"/>
      <path fill="#233446" d="M33 35Q43 43 53 42L57 47Q37 49 33 35"/>
    </symbol>

    <symbol id="wind" viewBox="0 0 64 64">
      <path fill="url(#breeze)" d="M5 33Q4 8 32 6Q56 6 59 30Q60 55 33 58Q7 56 5 33"/>
      <path fill="#08736d" d="M0 32L19 15L18 49ZM64 32L45 15L46 49Z"/>
      <path fill="#fffae4" d="M4 32L16 22V29H48V22L60 32L48 42V35H16V42Z"/>
      <path fill="none" stroke="#e0f4d8" stroke-linecap="round" stroke-width="3.5"
        d="M20 23H36C46 23 41 10 34 16M44 41H27C18 41 22 53 29 49"/>
    </symbol>
    <symbol id="column" viewBox="0 0 64 64">
      <use href="#wind" transform="rotate(90 32 32)"/>
    </symbol>
    <symbol id="fog" viewBox="0 0 64 64">
      <path fill="url(#lilac)" d="M9 20Q11 7 26 6H45Q58 7 57 24Q66 33 57 45Q56 58 42 58H21Q6 58 7 41Q-1 32 9 20"/>
      <path stroke="#faf7ee" stroke-width="4.5" stroke-linecap="round" fill="none"
        d="M10 34L23 34Q31 32 26 26Q22 22 18 28M27 21C36 8 52 22 43 30Q37 35 35 28M36 40H50Q56 39 53 33M16 41H28Q34 41 33 46Q32 51 26 48"/>
      <path fill="#ece3ff" d="M10 16L15 10L20 16L15 21ZM42 49L47 44L52 49L47 54Z"/>
    </symbol>
    <symbol id="bolt" viewBox="0 0 64 64">
      <path fill="url(#amethyst)" d="M4 33Q6 6 31 5Q58 4 60 31Q60 55 32 59Q5 58 4 33"/>
      <path fill="#ffe386" d="M38 2L13 36H29L22 62L52 27H36L48 2Z"/>
      <path fill="#fffae1" d="M38 2L13 36H21ZM15 10Q16 17 22 17Q16 18 15 25Q14 18 8 17Q14 16 15 10M49 39L52 45L58 47L52 49L49 55L47 49L41 47L47 45Z"/>
    </symbol>
    <symbol id="stone" viewBox="0 0 64 64">
      <path fill="#46565b" d="M2 40L14 12L39 6L57 21L62 46L46 58L14 56Z"/>
      <path fill="#87928a" d="M2 40L14 12L39 6L46 26L22 37L14 56Z"/>
      <path fill="#bec4ac" d="M3 38L14 12L39 6L30 16L18 21Z"/>
      <path fill="#62706e" d="M46 26L57 21L62 46L46 58L44 44L24 53L23 36Z"/>
      <path fill="#7c984d" d="M11 15Q8 7 20 9Q29 0 39 6Q46 14 32 14L19 19Z"/>
    </symbol>
    <symbol id="cargo" viewBox="0 0 64 64">
      <path fill="#21554b" d="M8 18H56L51 54Q32 63 13 54Z"/>
      <path fill="#5c9379" d="M11 23L39 23L37 55L17 52Z"/>
      <path fill="#fdedbd" d="M5 10L57 10L60 21Q32 28 4 21Z"/>
      <path fill="#9b3726" d="M7 12L14 5H50L58 12Z"/>
      <path fill="#ed5233" d="M27 9H35V58H27ZM7 17H57V24H7Z"/>
      <path stroke="#ca3627" stroke-width="5" fill="none" d="M32 19C12 -4 7 27 32 19C55 27 53 -4 32 19"/>
      <circle cx="31" cy="38" r="12" fill="#fff8d9"/>
      <path fill="#16604d" d="M30 46Q27 34 39 29Q40 41 30 46M30 46Q20 44 22 35Q29 36 30 46"/>
    </symbol>
    <symbol id="vine" viewBox="0 0 64 64">
      <path stroke="#315d32" stroke-width="6" fill="none" d="M1 51Q27 64 44 46Q64 27 55 1M0 9Q32 12 34 37Q36 55 58 62"/>
      <path stroke="#9eb847" stroke-width="2" fill="none" d="M2 49Q25 61 42 45Q62 26 54 2M0 7Q34 12 35 36Q38 55 60 61"/>
      <path fill="#538035" d="M52 32Q39 19 47 9Q57 18 52 32M31 23Q30 7 42 3Q46 18 31 23M17 52Q5 51 6 36Q18 38 17 52M43 51Q58 38 64 45Q60 55 43 51"/>
    </symbol>
    <symbol id="snow" viewBox="0 0 64 64">
      <circle cx="32" cy="32" r="30" fill="#97d1e0"/>
      <g stroke="#246584" stroke-linecap="round" stroke-width="4.5" fill="none">
        ${[0,60,120,180,240,300].map(angle=>`<path transform="rotate(${angle} 32 32)" d="M32 32V8M23 12L32 20L41 12"/>`).join('')}
      </g>
    </symbol>
    <symbol id="star" viewBox="0 0 64 64">
      <path fill="currentColor" d="M32 3L41 22L62 25L47 40L51 61L32 51L13 61L17 40L2 25L23 22Z"/>
    </symbol>
  </defs>`;
})();

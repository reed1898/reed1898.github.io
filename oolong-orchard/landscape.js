// A pair of compositions painted with the same ink, over the same paper.
// The narrow scroll reserves a strip of sky above the counters. On a wide
// screen the mountains frame an open valley behind the porcelain board.
(() => {
  const canvas = document.querySelector('#hills');
  const ctx = canvas.getContext('2d');

  function paint() {
    const { width, height } = canvas.getBoundingClientRect();
    const board = document.querySelector('.frame').getBoundingClientRect();
    const narrow = width / height < .93;
    const pixelRatio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    ctx.scale(pixelRatio, pixelRatio);
    let seed = 9321;
    const random = () => ((seed = Math.imul(seed,1664525)+1013904223|0) >>> 0) / 4294967296;
    const range = (a,b) => a + random() * (b-a);
    const paper = '#f8f6ec';
    function wash(y1, y2, ...colours) {
      const result = ctx.createLinearGradient(0,y1,0,y2);
      colours.forEach((colour,i) => result.addColorStop(i/(colours.length-1),colour));
      return result;
    }
    function shape(colour, d) {
      ctx.fillStyle = colour;
      ctx.fill(new Path2D(d));
    }
    function stroke(colour, weight, d) {
      ctx.strokeStyle = colour;
      ctx.lineWidth = weight;
      ctx.stroke(new Path2D(d));
    }
    function oval(colour,x,y,w,h,angle=0) {
      ctx.beginPath();
      ctx.ellipse(x,y,w,h,angle,0,Math.PI*2);
      ctx.fillStyle=colour;
      ctx.fill();
    }
    function at(x,y,scale,draw,rot=0,sy=scale) {
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(rot);
      ctx.scale(scale,sy);
      draw();
      ctx.restore();
    }
    function sunrise() {
      oval(wash(-52,53,'#e8805d','#f6b98a','#f6cb9d'),0,0,53,53);
      shape('#fffcf0ad','M-104 11Q-51 6 -26 8L45 10L-86 13ZM-22 21Q45 15 140 18L97 20Z');
      stroke('#fffdebcd',1.2,'M-85 14H-9M20 23H90');
    }
    function swallows() {
      const flight = [[0,0,1,-.2],[31,-17,.67,.15],[50,-23,.4,.25],[-36,-4,.48,-.5]];
      for (const [x,y,s,r] of flight) at(x,y,s,()=>{
        shape('#2d5d59','M-17 -7Q-6 -7 0 0Q7 -5 16 -2Q4 -2 -1 4L-4 3Q-7 -3 -17 -7');
      },r);
    }
    function cypress() {
      shape('#245b53','M-3 1L-1 -60L2 -19L3 0');
      for(let j=0;j<46;j++) {
        let t=random();
        let w=3+13*Math.sin(Math.pow(t,.75)*Math.PI);
        oval(j%3===1?'#3d7b64':'#2d665b',range(-w*.4,w*.4),-9-t*45,w*range(.32,.7),range(3,10),range(-1,1));
      }
      for(let j=0;j<9;j++) oval('#94af68',range(-10,2),range(-49,-22),1.4,2.4);
    }
    function cottage() {
      shape('#fffbdf','M-31 0L-31 -22L24 -29L38 -15V1Z');
      shape('#e2cba0','M-29 -19H12V0H-29Z');
      shape('#295453','M-44 -15Q-41 -15 -38 -18L-24 -32H25L45 -13L38 -14L23 -24L14 -16Z');
      shape('#52706a','M-36 -19L-24 -32H24L11 -19Z');
      stroke('#365a53',2,'M-26 -33H26M-9 -13V-8M-19 -13V-8M25 -18V-14');
      shape('#865133','M19 0V-12H28V0');
      oval('#ce5c3d',34,-12,3,4);
    }
    function village() {
      for (const [x,y,s] of [[-80,-2,.77],[-61,2,1.13],[-46,-2,.85],[26,-8,.95],[38,-4,1.4],[54,2,.9]])
        at(x,y,s,cypress);
      at(85,1,.72,cottage);
      at(-33,6,.79,cottage);
      at(16,10,.99,cottage);
      at(58,12,.55,cypress);
      at(-81,10,.56,cypress);
    }
    function hedgerow() {
      for (const [x,y,r] of [[-97,2,17],[-72,6,10],[-58,4,7],[-36,8,8],[49,4,11],[61,8,8],[101,1,13]]) {
        oval('#387c64',x,y,r,r*.55);
        for(let i=0;i<8;i++) {
          let u=range(-.9,.9);
          oval(i%3?'#559262':'#91aa5a',x+u*r,y-r*(.66-u*u*.5),r*.28,r*.19,-.4);
        }
      }
    }
    function floatingLeaf() {
      shape(wash(-14,12,'#b4c551','#609047'),'M0 0Q14 -25 54 -4Q30 12 0 0');
      shape('#30725b','M0 0Q24 -6 54 -4Q21 12 0 0');
      shape('#fff6b5','M5 0Q18 -6 47 -4Q26 -4 5 0');
    }
    function sprig() {
      shape('#185e53','M-12 56Q58 0 163 -4Q61 7 -12 64');
      const shoots=[[8,42,-1.86,1.76],[39,25,-1.23,2.06],[65,18,-.87,1.56],
        [103,5,-.41,1.63],[83,11,.72,1.64],[20,34,.27,1.75],[122,2,.32,1.66]];
      for(const [x,y,r,s] of shoots) at(x,y,s,()=>{
        shape(wash(-14,13,'#81a859','#307759','#15534c'),
          'M0 0Q12 -23 54 -5L48 -2L49 -1Q21 14 0 0');
        shape('#165e51','M0 0Q14 -1 54 -5Q21 14 0 0');
        shape('#e3de84','M0 0Q22 -5 48 -4L22 -2Z');
      },r);
    }
    function blossom() {
      for(let i=0;i<6;i++) {
        ctx.rotate(Math.PI/3);
        shape(wash(-34,0,'#fffff5','#fff8d6','#f1cc7b'),
          'M0 0C-26 -12 -15 -38 0 -32Q20 -37 15 -16Q11 -4 0 0');
      }
      oval('#cb7834',0,0,11,11);
      for(let i=0;i<24;i++) {
        let a=random()*Math.PI*2,r=random()*12;
        oval(i%3?'#fabb32':'#ffe796',Math.cos(a)*r,Math.sin(a)*r,2.3,2.4);
      }
    }
    // White, tapering gusts, interrupted by drifting tea leaves.
    function gust() {
      shape('#fffef0e8','M-15 69C137 133 241 20 338 34C426 44 348 106 321 66C295 27 446 -30 650 14C471 -18 302 25 326 64C349 99 418 48 339 39C227 22 158 143 -15 69');
      shape('#f9ffeece','M58 106C148 117 218 62 293 49Q245 65 217 81Q127 121 58 106M373 39C442 3 520 15 602 22Q453 6 373 39');
      for(const [x,y,s,r] of [[73,77,.42,.5],[161,80,.74,-.48],[251,41,.37,-.05],[385,17,.57,-.52],[478,-8,.73,.27],[567,30,.31,.4]])
        at(x,y,s,floatingLeaf,r);
    }
    // Tea hedges laid along the rounded contour of a hill.
    function fields() {
      shape(wash(0,349,'#90b778','#518b66','#337164'),
        'M-20 5Q129 -17 286 58C407 114 477 194 741 160L741 460H-20Z');
      for(let i=0;i<8;i++) {
        at(-25,i*(17+i*2.5),1,()=>{
          shape(wash(0,180,'#acc770','#89b479','#417f66'),
            'M0 0C318 -7 306 199 764 132C420 203 251 29 0 23Z');
          shape('#28665877','M0 21C263 16 372 200 764 132C395 218 253 24 0 32Z');
          shape('#f3e497b0','M0 2Q124 -2 273 66Q155 9 0 5Z');
        },-.027*i,1+i*.063);
      }
    }
    function scroll() {
      ctx.fillStyle=wash(0,408,'#deede4','#f8f4e3','#f8f5e9');
      ctx.fillRect(0,0,780,408);
      at(555,171,.91,sunrise);
      shape(wash(137,285,'#c2dbcf','#f8f4e4'),
        'M0 196L70 167L92 174Q130 141 162 154L247 206Q309 194 350 170L376 177L415 161L502 215L570 193L596 207Q756 158 794 152V304H0Z');
      shape(wash(140,303,'#8dbbb2','#e3eddd'),
        'M0 143Q46 138 90 179L107 176Q121 172 150 196C199 236 265 226 330 254Q405 204 442 212L524 251L634 190L658 198L771 133L795 146V327H0Z');
      shape('#f9f6e580','M0 218Q193 196 355 244Q213 226 0 251ZM378 218Q559 234 770 193Q620 233 378 218');
      shape(wash(190,344,'#3c827d','#c7ded0'),
        'M0 177L80 213Q146 206 211 259L238 257L299 279Q366 299 416 281Q502 239 558 250C654 264 700 197 780 179V353H0Z');
      shape('#faf9edad','M194 285Q364 282 521 264Q438 288 293 310ZM457 321Q517 281 775 264L769 315Z');
      at(386,201,.93,swallows);
      at(-47,85,1.37,gust,.143);
      at(170,272,.89,village);
      shape('#76a689','M0 279Q249 261 398 326L0 359Z');
      at(170,277,.89,hedgerow);
      at(787,238,-1.11,fields,0,.72);
      at(-4,286,1.08,fields,-.02,.66);
      ctx.fillStyle=wash(311,400,'#f8f6ec00','#f8f6ec99',paper);
      ctx.fillRect(-4,311,788,640);
    }
    function panorama() {
      ctx.fillStyle=wash(0,568,'#dbece3','#fdf5dd','#edf2e8');
      ctx.fillRect(0,0,1440,900);
      at(1140,171,1.22,sunrise);
      shape(wash(133,442,'#b2d3c6','#f1efdc'),
        'M0 93C54 108 112 186 203 186Q222 184 252 159C287 134 301 208 441 237L535 191L604 242L855 299L957 198L1029 238L1105 260C1142 258 1219 136 1258 172C1296 198 1326 89 1360 118Q1383 132 1440 71V505H0Z');
      shape(wash(163,483,'#78afa8','#e1e9d9'),
        'M0 203Q109 225 152 256C248 262 195 175 328 293L365 271Q438 271 532 351L828 412Q959 341 993 296L1050 305Q1120 246 1182 281Q1321 219 1328 223Q1374 215 1440 162V526H0Z');
      shape('#fffdf0b8','M0 271Q173 272 399 329Q235 296 0 307ZM996 271Q1254 281 1440 210Q1245 312 996 271');
      shape(wash(196,472,'#468b85','#cae0ce'),
        'M0 182Q73 201 149 278L170 273Q200 267 261 314Q383 373 541 390L902 473Q982 338 1127 347Q1223 315 1288 273L1334 282L1440 204V567H0Z');
      shape('#fffff4a3','M0 345Q155 398 501 342Q228 419 0 403ZM876 428Q1139 354 1440 339Q1120 378 876 460');
      shape(wash(287,540,'#307575','#aacbb9'),
        'M0 268Q58 289 169 365Q386 411 595 493L924 505C1109 412 1210 458 1310 383L1440 315V700H0Z');
      at(1052,207,1.05,swallows);
      at(228,432,1.37,village);
      shape(wash(432,587,'#73a181','#45897b'),'M0 452Q211 440 253 443Q322 433 471 431L625 647H0Z');
      at(228,439,1.37,hedgerow);
      at(1440,459,-1.13,fields,.075,1.27);
      at(0,445,1.32,fields,0,1.48);
      at(-41,200,1.05,gust,.096);
      at(1470,358,-1.31,gust,.04,1.15);
      // Mist moves into the valley, leaving the central information on light paper.
      ctx.fillStyle=wash(585,875,'#f8f6ec00','#f8f6ecce',paper);
      ctx.fillRect(0,585,1440,315);
      const clear = ctx.createLinearGradient(0,0,1440,0);
      for (const [stop,alpha] of [[0,'00'],[.18,'08'],[.26,'87'],[.325,'fb'],[.5,'ff'],[.675,'fb'],[.74,'87'],[.82,'08'],[1,'00']])
        clear.addColorStop(stop,paper+alpha);
      ctx.fillStyle=clear;
      ctx.fillRect(0,0,1440,900);
      at(-27,845,1.98,sprig,.04);
      at(109,824,1.32,blossom);
      at(194,876,.79,blossom);
      at(1440,844,-1.21,sprig,0,1.21);
      at(1169,861,.8,floatingLeaf,-.37);
      at(386,760,.56,floatingLeaf,.53);
      at(310,111,.79,floatingLeaf,-.4);
      at(345,86,.31,floatingLeaf,-.04);
    }
    ctx.fillStyle=paper;
    ctx.fillRect(0,0,width,height);
    if(narrow) {
      const hero=board.y-document.querySelector('.goals').offsetHeight;
      at(0,0,width/780,scroll,0,hero/421);
      at(0,height-44,width/780,()=>{
        shape('#dde9d9','M0 15Q123 -18 306 68Q530 119 780 5V106H0Z');
        shape('#a8cbb3','M0 33Q94 -8 305 90L0 100ZM357 100Q635 63 780 24V105H357Z');
        shape('#5b977f','M500 98Q668 75 780 45V104Z');
        at(-21,52,1.24,sprig,.13);
        at(86,52,.83,blossom);
        at(575,54,.82,floatingLeaf,-.31);
        at(664,19,.53,floatingLeaf,.43);
      },0,44/88);
    } else {
      at(0,0,width/1440,panorama,0,height/900);
    }
    // Fine fibre and pigment variation, confined to the background.
    const img = ctx.getImageData(0,0,canvas.width,canvas.height);
    for(let i=0;i<img.data.length;i+=4) {
      const grain = (random()+random()-1)*6;
      img.data[i]+=grain;
      img.data[i+1]+=grain;
      img.data[i+2]+=grain;
    }
    ctx.putImageData(img,0,0);
  }
  paint();
  window.addEventListener('resize',paint);
})();

/* Verzonnen telefoonmeldingen, getekend op een canvas van 512 bij 300. */
export const MELDING=[['Nieuw filmpje!','Nu kijken','#ff5f7a',3],['3 berichtjes','Tik om te lezen','#3fc4a0',3],['Kom terug!','We missen je','#ff9a3c',9],['Wie is online?','Even kijken','#4fb0ec',2],['Like mij!','Tik, tik, tik','#ff6bb0',7],['Pling!','Kijk dan','#a873ff',5]];
export function teken(g,s){const [t,o,k,c]=MELDING[s],P=Math.PI;
 g.clearRect(0,0,512,300);g.save();g.shadowColor='rgba(60,20,60,.35)';g.shadowBlur=20;g.shadowOffsetY=9;const q=g.createLinearGradient(0,44,0,266);q.addColorStop(0,'#fffdf7');q.addColorStop(1,'#ffe6d2');g.fillStyle=q;g.beginPath();g.roundRect(18,46,440,216,52);g.fill();g.restore();
 g.lineWidth=11;g.strokeStyle=k;g.beginPath();g.roundRect(18,46,440,216,52);g.stroke();g.fillStyle=k;g.beginPath();g.arc(98,154,56,0,7);g.fill();g.fillStyle='#ffffff55';g.beginPath();g.ellipse(84,126,26,13,-.5,0,7);g.fill();
 g.save();g.translate(98,154);g.scale(1.25,1.25);g.fillStyle=g.strokeStyle='#fff';g.lineCap=g.lineJoin='round';
 if(s==0){g.lineWidth=7;g.beginPath();g.moveTo(-10,-17);g.lineTo(18,0);g.lineTo(-10,17);g.closePath();g.fill();g.stroke()}
 else if(s==1){g.beginPath();g.roundRect(-27,-22,54,36,14);g.fill();g.beginPath();g.moveTo(-14,10);g.lineTo(-18,26);g.lineTo(2,12);g.fill();g.fillStyle=k;for(const i of [-1,0,1]){g.beginPath();g.arc(i*13,-4,4.5,0,7);g.fill()}}
 else if(s==2){g.rotate(.25);g.beginPath();g.roundRect(-14,-4,28,26,11);g.fill();g.lineWidth=7.5;for(const [x,y,a] of [[-10,-20,-.12],[-1,-25,0],[8,-21,.12]]){g.beginPath();g.moveTo(x*.9,2);g.lineTo(x,y);g.stroke()}g.beginPath();g.moveTo(12,12);g.lineTo(23,0);g.stroke()}
 else if(s==3)for(const [x,z] of [[13,.82],[-10,1]]){g.save();g.translate(x,2);g.scale(z,z);g.lineWidth=4;g.strokeStyle=k;g.beginPath();g.arc(0,-12,11,0,7);g.fill();g.beginPath();g.roundRect(-18,3,36,24,[16,16,4,4]);g.stroke();g.fill();g.restore()}
 else if(s==4){g.beginPath();g.moveTo(0,24);g.bezierCurveTo(-42,-4,-24,-34,0,-13);g.bezierCurveTo(24,-34,42,-4,0,24);g.fill()}
 else{g.beginPath();g.moveTo(-21,13);g.quadraticCurveTo(-14,8,-14,-5);g.arc(0,-6,14,P,0);g.quadraticCurveTo(14,8,21,13);g.closePath();g.fill();g.beginPath();g.arc(0,19,6,0,7);g.fill();g.lineWidth=4;for(const z of [-1,1]){g.beginPath();g.arc(0,-6,25,z<0?P*.85:-P*.15,z<0?P*1.15:P*.15);g.stroke()}}
 g.restore();g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle='#2a1a44';g.font='700 43px Fredoka,sans-serif';g.fillText(t,172,150,268);g.fillStyle='#7a5a86';g.font='800 27px Nunito,sans-serif';g.fillText(o,172,194,268);
 g.fillStyle='#ff3b5c';g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.arc(450,62,38,0,7);g.fill();g.stroke();g.fillStyle='#fff';g.font='700 42px Fredoka,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(c,450,65)}

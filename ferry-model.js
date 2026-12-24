/* The same visible totals can support opposite conclusions.
   Counts are on-time crossings and all crossings, rough water first. */
(function(root){
 'use strict'
 const model=typeof module!=='undefined'&&module.exports?require('./model'):root.MixModel
 const topics=Object.freeze(['evidence','rates','both','explain'])
 function options(hash){
   const match=/^#(en|vi)-(evidence|rates|both|explain)$/.exec(hash)
   return match?{language:match[1],topic:match[2]}:{language:'en',topic:'both'}
 }
 function log(x,share=60){
   if(!Number.isInteger(x)||x<0||x>20)throw new RangeError('Choose 0 to 20 on-time rough crossings')
   const rows=[[x,20,70-x,80],[52,80,16,20]]
   const {a,b,winner}=model.compare(rows,share)
   return {rows,share,a,b,winner,rough:x*80===52*20?'tie':x*80>52*20?'a':'b'}
 }
 function parts(row,share){
   const q=model.measure(row,share)
   return [q.peak*share/100,q.quiet*(100-share)/100]
 }
 // A different log has A at 14/20 and 56/80. Both rates are 70%.
 // Use 300 crossings so the exact tie at 2/3 is reachable without rounding.
 function crossing(rough){
   if(!Number.isInteger(rough)||rough<0||rough>300)throw new RangeError('Choose a count in 0..300')
   const a=70*300,b=65*rough+80*(300-rough)
   return {a:a/300,b:b/300,rough,calm:300-rough,winner:a===b?'tie':a>b?'a':'b'}
 }
 function readRates(a,b){
   const parse=s=>{
     if(typeof s!=='string'||!/^\d{1,3}([.,]\d{1,2})?$/.test(s.trim()))return NaN
     const n=Number(s.trim().replace(',','.'))
     return n<=100?n:NaN
   }
   const answers=[parse(a),parse(b)]
   if(!answers.every(Number.isFinite))return null
   const expected=log(10)
   const classify=(v,k)=>{
     const row=expected[k]
     if(v===row.matched)return 'ok'
     if(v===row.raw)return 'raw'
     if(v===(row.peak+row.quiet)/2)return 'mean'
     if(v===log(10,40)[k].matched)return 'flipped'
     return 'show'
   }
   return {answers,kind:[classify(answers[0],'a'),classify(answers[1],'b')]}
 }
 const api=Object.freeze({log,parts,options,topics,crossing,readRates})
 if(typeof module!=='undefined'&&module.exports)module.exports=api
 else root.MixFerry=api
})(globalThis)

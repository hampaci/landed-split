import fs from 'node:fs';
import solc from 'solc';
const sources=Object.fromEntries(['LandedSplit','TestUSDG'].map(n=>[`contracts/${n}.sol`,{content:fs.readFileSync(`contracts/${n}.sol`,'utf8')} ]));
const output=JSON.parse(solc.compile(JSON.stringify({language:'Solidity',sources,settings:{optimizer:{enabled:true,runs:200},evmVersion:'shanghai',outputSelection:{'*':{'*':['abi','evm.bytecode.object']}}}}),{import:p=>{try{return {contents:fs.readFileSync(`node_modules/${p}`,'utf8')}}catch{return {error:`Missing ${p}`}}}}));
const errors=(output.errors||[]).filter(x=>x.severity==='error');if(errors.length)throw Error(errors.map(x=>x.formattedMessage).join('\n'));
fs.mkdirSync('artifacts',{recursive:true});
for(const n of ['LandedSplit','TestUSDG']){const c=output.contracts[`contracts/${n}.sol`][n];fs.writeFileSync(`artifacts/${n}.json`,JSON.stringify({abi:c.abi,bytecode:'0x'+c.evm.bytecode.object},null,2));}
fs.mkdirSync('public/vendor',{recursive:true});fs.copyFileSync('node_modules/ethers/dist/ethers.min.js','public/vendor/ethers.js');fs.copyFileSync('artifacts/LandedSplit.json','public/contract.json');
fs.copyFileSync('artifacts/TestUSDG.json','public/fixture.json');
fs.copyFileSync('node_modules/ganache/dist/web/ganache.min.js','public/vendor/ganache.js');
fs.copyFileSync('node_modules/ganache/dist/web/ganache.min.js.LICENSE.txt','public/vendor/ganache.LICENSE.txt');
console.log('Compiled LandedSplit and local fixture with Solidity',solc.version());

fs.copyFileSync('node_modules/ethers/LICENSE.md','public/vendor/ethers.LICENSE.md');fs.copyFileSync('node_modules/ganache/LICENSE','public/vendor/ganache.MIT-LICENSE.txt');

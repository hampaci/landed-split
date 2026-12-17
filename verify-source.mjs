// Free source verification for the already-published testnet contract. No wallet needed.
import fs from 'node:fs';import solc from 'solc';import assert from 'node:assert/strict';import {JsonRpcProvider,AbiCoder} from 'ethers';
const archive='evidence/deployment-standard-input.json';
let input;if(fs.existsSync(archive)){input=JSON.parse(fs.readFileSync(archive))}else{
 const sources=Object.fromEntries(['LandedSplit','TestUSDG'].map(n=>[`contracts/${n}.sol`,{content:fs.readFileSync(`contracts/${n}.sol`,'utf8')}]));
 const settings={optimizer:{enabled:true,runs:200},evmVersion:'shanghai',outputSelection:{'*':{'*':['abi','evm.bytecode.object']}}};input={language:'Solidity',sources,settings};const all={...sources};
 solc.compile(JSON.stringify(input),{import:p=>{const content=fs.readFileSync('node_modules/'+p,'utf8');all[p]={content};return{contents:content}}});input.sources=all;
 fs.writeFileSync(archive,JSON.stringify(input,null,2));
}
const output=JSON.parse(solc.compile(JSON.stringify(input))),bytecode='0x'+output.contracts['contracts/LandedSplit.sol'].LandedSplit.evm.bytecode.object;
const deployment=JSON.parse(fs.readFileSync('evidence/arbitrum-deployment.json')),rpc=new JsonRpcProvider('https://sepolia-rollup.arbitrum.io/rpc');assert.equal(BigInt(await rpc.send('eth_chainId',[])),421614n);
const transaction=await rpc.getTransaction(deployment.transaction);assert.equal(transaction.data,bytecode+AbiCoder.defaultAbiCoder().encode(['address'],[deployment.token]).slice(2),'Archived input must reproduce exact deployment bytes, including constructor arguments');
console.log('Archived source reproduces exact public deployment transaction bytes.');
if(process.argv[2]!=='submit')process.exit(0);
const body={stdJsonInput:JSON.parse(fs.readFileSync(archive)),compilerVersion:solc.version().split('.Emscripten')[0],contractIdentifier:'contracts/LandedSplit.sol:LandedSplit',creationTransactionHash:deployment.transaction};
const url='https://sourcify.dev/server/v2/verify/421614/'+deployment.contract;
const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
const result=await response.json();fs.writeFileSync('evidence/source-verification-request.json',JSON.stringify({url,httpStatus:response.status,result},null,2));console.log(JSON.stringify({httpStatus:response.status,result},null,2));

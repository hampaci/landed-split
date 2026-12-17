// Public, read-only reproduction. No wallet files or private keys needed.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {JsonRpcProvider,Contract,keccak256,toUtf8Bytes} from 'ethers';
const p=new JsonRpcProvider('https://sepolia-rollup.arbitrum.io/rpc');assert.equal(BigInt(await p.send('eth_chainId',[])),421614n);
const j=JSON.parse(fs.readFileSync('public/testnet-evidence.json')),d=JSON.parse(fs.readFileSync('evidence/arbitrum-deployment.json'));assert.equal(j.complete,true);assert.equal(j.contract,d.contract);
const c=new Contract(j.contract,JSON.parse(fs.readFileSync('artifacts/LandedSplit.json')).abi,p);
assert.equal((await c.token()).toLowerCase(),'0xffc95faa3d63cde504a05b567c600b78c0b41892');
const t=new Contract(j.token,['function balanceOf(address) view returns(uint256)'],p),s=await c.shipment(1);
assert.equal(s.status,2n);assert.equal(s.version,2n);assert.equal(s.total,144000000n);assert.equal(s.termsHash,keccak256(toUtf8Bytes(j.termsDocument.text)));
assert.equal(await c.totalLiability(),0n);assert.equal(await t.balanceOf(j.contract),0n);
for(const row of j.after.wallets)assert.equal(String(await t.balanceOf(row.address)),row.testUSDG);
for(const b of s.buyers)assert.equal(await c.claimable(b),0n);
const receipts=await Promise.all([...j.transactions,...j.deploymentTransactions].map(r=>p.getTransactionReceipt(r.hash)));
assert.equal(receipts.length,23);assert.equal(receipts.filter(r=>r.status===0).length,1);
for(let i=0;i<j.transactions.length;i++){assert.equal(receipts[i].status,j.transactions[i].status);assert.equal(String(receipts[i].fee),j.transactions[i].feeWei);}
const fee=receipts.reduce((n,r)=>n+r.fee,0n);assert.equal(String(fee),j.totalRecordedFeesWei);
// All accounts started with no native assets; one faucet supplied 0.00151 ETH.
assert.equal(j.after.wallets.reduce((n,r)=>n+BigInt(r.gasWei),0n)+fee,1510000000000000n);
const result={checkedAt:new Date().toISOString(),chainId:421614,contract:j.contract,receipts:receipts.length,minedExpectedRejections:1,paidTestUSDG:'144',refunds:['8','2','0'],remainingEscrowTokens:'0',remainingLiability:'0',termsHashVerified:true,totalRecordedFaucetFeesWei:String(fee),failedFaucetFeesWei:j.failedTransactionFeesWei};
fs.writeFileSync('evidence/public-verification.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));

// Disposable, synthetic assets on Arbitrum Sepolia only. No mainnet/private user wallet.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {Wallet,NonceManager,JsonRpcProvider,Contract,parseEther,parseUnits,keccak256,toUtf8Bytes} from 'ethers';
const provider=new JsonRpcProvider('https://sepolia-rollup.arbitrum.io/rpc');provider.pollingInterval=800;
assert.equal(BigInt(await provider.send('eth_chainId',[])),421614n,'Arbitrum Sepolia only');
const keys=JSON.parse(fs.readFileSync('.local/arbitrum-test-wallets.json'));
const signers=keys.map(w=>new NonceManager(new Wallet(w.privateKey,provider)));
const addresses=keys.map(w=>w.address),deployment=JSON.parse(fs.readFileSync('evidence/arbitrum-deployment.json'));
const contract=new Contract(deployment.contract,JSON.parse(fs.readFileSync('artifacts/LandedSplit.json')).abi,signers[0]);
const token=new Contract(await contract.token(),['function balanceOf(address) view returns(uint256)','function approve(address,uint256) returns(bool)','function decimals() view returns(uint8)'],signers[0]);
assert.equal((await token.getAddress()).toLowerCase(),'0xffc95faa3d63cde504a05b567c600b78c0b41892');assert.equal(await token.decimals(),6n);
const u=n=>parseUnits(String(n),6),file='evidence/arbitrum-demo.json';
if(fs.existsSync(file))throw Error('Demo journal exists. Inspect it before continuing; never blindly rerun funded scenarios.');
const initial=await contract.shipment(1);assert.equal(initial.status,1n);assert.equal(initial.version,1n);assert.equal(initial.organizer,addresses[0]);
for(let i=1;i<=3;i++){assert.equal((await contract.positions(1,addresses[i])).deposited,0n);assert.ok(await token.balanceOf(addresses[i])>=u([0,80,50,24][i]),'Free buyer test USDG required');}
assert.ok(await provider.getBalance(addresses[0])>=parseEther('0.0007'),'Free gas required; no purchase');
const journal={network:'Arbitrum Sepolia',chainId:421614,contract:deployment.contract,token:await token.getAddress(),startedAt:new Date().toISOString(),complete:false,notice:'Synthetic test assets only; expected rejected transaction spends faucet gas',transactions:[],checks:[]};
const save=()=>fs.writeFileSync(file,JSON.stringify(journal,null,2));save();
async function record(action,transaction,expectedRevert=false){const t=await transaction;let r;try{r=await t.wait()}catch(e){if(!expectedRevert||!e.receipt)throw e;r=e.receipt;}assert.equal(r.status,expectedRevert?0:1);journal.transactions.push({action,hash:r.hash,block:r.blockNumber,status:r.status,gasUsed:String(r.gasUsed),feeWei:String(r.fee),explorer:'https://sepolia.arbiscan.io/tx/'+r.hash});save();return r;}
async function snapshot(){return{wallets:await Promise.all(addresses.map(async address=>({address,gasWei:String(await provider.getBalance(address,'latest')),testUSDG:String(await token.balanceOf(address))}))),escrowTokens:String(await token.balanceOf(deployment.contract)),liability:String(await contract.totalLiability())};}
try{
 journal.before=await snapshot();save();
 for(let i=1;i<=3;i++)if(await provider.getBalance(addresses[i])<parseEther('0.0001'))await record('Distribute free test gas to buyer '+i,signers[0].sendTransaction({to:addresses[i],value:parseEther('0.0002')}));
 for(let i=1;i<=3;i++){await record('Approve exact test deposit, buyer '+i,token.connect(signers[i]).approve(deployment.contract,u([0,80,50,24][i])));await record('Initial deposit/cap, buyer '+i,contract.connect(signers[i]).fund(1,u([0,80,50,23][i]),u([0,80,50,23][i])));await record('Approve quote v1, buyer '+i,contract.connect(signers[i]).approveQuote(1,1));}
 const text=JSON.stringify({reference:'Q-102 synthetic revised freight quote',shares:['72','48','24'],payee:addresses[4]});journal.termsDocument={encoding:'utf8',text};
 await record('Revise to 72 / 48 / 24',contract.revise(1,1,addresses[4],keccak256(toUtf8Bytes(text)),addresses.slice(1,4),[72,48,24].map(u)));
 for(let i=1;i<=3;i++)assert.equal((await contract.positions(1,addresses[i])).approvedVersion,0n);
 await assert.rejects(contract.settle.staticCall(1,1));await assert.rejects(contract.settle.staticCall(1,2));
 journal.checks.push('All approvals cleared; stale settlement and missing-consent settlement rejected by simulation');save();
 await record('Expected rejection: Carla approves above personal cap',contract.connect(signers[3]).approveQuote(1,2,{gasLimit:150000}),true);
 assert.equal((await contract.positions(1,addresses[3])).approvedVersion,0n);
 await record('Carla explicitly adds 1 and raises cap to 24',contract.connect(signers[3]).fund(1,u(1),u(24)));
 for(let i=1;i<=3;i++)await record('Approve quote v2, buyer '+i,contract.connect(signers[i]).approveQuote(1,2));
 const forwarderBefore=await token.balanceOf(addresses[4]);await record('Settle exact approved total',contract.settle(1,2));assert.equal(await token.balanceOf(addresses[4])-forwarderBefore,u(144));
 assert.equal(await contract.claimable(addresses[1]),u(8));assert.equal(await contract.claimable(addresses[2]),u(2));assert.equal(await contract.claimable(addresses[3]),0n);assert.equal(await contract.totalLiability(),u(10));
 for(let i=1;i<=2;i++)await record('Claim original buyer refund '+i,contract.connect(signers[i]).claim());
 await assert.rejects(contract.connect(signers[1]).claim.staticCall());await assert.rejects(contract.settle.staticCall(1,2));
 assert.equal(await contract.totalLiability(),0n);assert.equal(await token.balanceOf(deployment.contract),0n);
 journal.after=await snapshot();journal.deposited='154';journal.paid='144';journal.refunds=['8','2','0'];journal.unit='Official Paxos Arbitrum Sepolia test USDG';journal.checks.push('Mined over-cap rejection preserved zero approval','154 = 144 + 8 + 2; zero final escrow liability','Duplicate claim and duplicate settlement rejected by simulation');
 journal.recordedDemoFeesWei=String(journal.transactions.reduce((s,r)=>s+BigInt(r.feeWei),0n));journal.failedTransactionFeesWei=String(journal.transactions.filter(r=>r.status===0).reduce((s,r)=>s+BigInt(r.feeWei),0n));
 journal.deploymentTransactions=await Promise.all([deployment.transaction,deployment.setupTransaction].map(async hash=>{const r=await provider.getTransactionReceipt(hash);return{hash,gasUsed:String(r.gasUsed),feeWei:String(r.fee)};}));
 journal.totalRecordedFeesWei=String(BigInt(journal.recordedDemoFeesWei)+journal.deploymentTransactions.reduce((s,r)=>s+BigInt(r.feeWei),0n));journal.complete=true;journal.finishedAt=new Date().toISOString();save();console.log(JSON.stringify({complete:true,contract:deployment.contract,transactions:journal.transactions.length,paid:journal.paid,refunds:journal.refunds,totalRecordedFaucetFeesWei:journal.totalRecordedFeesWei,failedFeesWei:journal.failedTransactionFeesWei},null,2));
}catch(e){journal.error=e.shortMessage||e.message;save();throw e;}

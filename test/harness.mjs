import fs from 'node:fs';
import ganache from 'ganache';
import {BrowserProvider,ContractFactory,parseUnits,keccak256,toUtf8Bytes} from 'ethers';
export const artifact=n=>JSON.parse(fs.readFileSync(new URL(`../artifacts/${n}.json`,import.meta.url)));
export async function setup(decimals=6,chainId=1337){
 const chain=ganache.provider({logging:{quiet:true},chain:{chainId,hardfork:'shanghai'},wallet:{totalAccounts:10},miner:{timestampIncrement:1}});
 const provider=new BrowserProvider(chain);provider.pollingInterval=10;
 const signers=await Promise.all(Array.from({length:7},(_,i)=>provider.getSigner(i)));
 const addresses=await Promise.all(signers.map(s=>s.getAddress()));const unit=n=>parseUnits(String(n),decimals);
 const T=artifact('TestUSDG'),L=artifact('LandedSplit');
 const token=await new ContractFactory(T.abi,T.bytecode,signers[0]).deploy(decimals);await token.waitForDeployment();
 const escrow=await new ContractFactory(L.abi,L.bytecode,signers[0]).deploy(await token.getAddress());await escrow.waitForDeployment();
 for(let i=1;i<=4;i++){await(await token.mint(addresses[i],unit(1000))).wait();await(await token.connect(signers[i]).approve(await escrow.getAddress(),unit(1000))).wait();}
 const hash=s=>keccak256(toUtf8Bytes(s));
 async function create(shares=[60,40,20],buyers=addresses.slice(1,4),seconds=86400){const block=await provider.getBlock('latest');await(await escrow.create(addresses[4],block.timestamp+seconds,hash('Freight quote A'),buyers,shares.map(unit))).wait();return Number(await escrow.count());}
 return {chain,provider,signers,addresses,unit,token,escrow,hash,create,close:()=>chain.disconnect()};
}

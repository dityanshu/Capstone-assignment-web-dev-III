import { useEffect, useState } from "react";
import { api } from "../services/api";
export default function Profile(){
 const [form,setForm]=useState({bloodGroup:"O+",city:"",lastDonationDate:"",available:true}),[message,setMessage]=useState("");
 useEffect(()=>{api("/donors/me").then(({donor})=>setForm({...donor,lastDonationDate:donor.lastDonationDate?donor.lastDonationDate.slice(0,10):""})).catch(e=>setMessage(e.message));},[]);
 async function submit(e){e.preventDefault();try{await api("/donors/me",{method:"PUT",body:JSON.stringify({...form,lastDonationDate:form.lastDonationDate||null})});setMessage("Profile updated successfully");}catch(e){setMessage(e.message);}}
 return <main className="auth-wrap"><form className="panel auth" onSubmit={submit}><span className="eyebrow">DONOR SETTINGS</span><h1>My donor profile</h1>{message&&<p className="notice">{message}</p>}<label>Blood group<select value={form.bloodGroup} onChange={e=>setForm({...form,bloodGroup:e.target.value})}>{["A+","A-","B+","B-","AB+","AB-","O+","O-"].map(g=><option key={g}>{g}</option>)}</select></label><label>City<input required value={form.city} onChange={e=>setForm({...form,city:e.target.value})}/></label><label>Last donation date<input type="date" value={form.lastDonationDate} onChange={e=>setForm({...form,lastDonationDate:e.target.value})}/></label><label className="check"><input type="checkbox" checked={form.available} onChange={e=>setForm({...form,available:e.target.checked})}/> I am currently available to be contacted</label><button className="btn primary full">Save changes</button></form></main>;
}

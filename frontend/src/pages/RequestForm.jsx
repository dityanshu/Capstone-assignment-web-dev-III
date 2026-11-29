import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
export default function RequestForm(){
 const nav=useNavigate();const [form,setForm]=useState({bloodGroup:"O+",units:1,city:"",urgency:"normal",notes:""}),[error,setError]=useState("");
 function change(e){setForm({...form,[e.target.name]:e.target.value});}
 async function submit(e){e.preventDefault();try{const data=await api("/requests",{method:"POST",body:JSON.stringify({...form,units:Number(form.units)})});setError(`Created successfully. ${data.matchingDonors} matching donor profile(s) found.`);setTimeout(()=>nav("/dashboard"),1400);}catch(err){setError(err.message);}}
 return <main className="auth-wrap"><form className="panel auth" onSubmit={submit}><span className="eyebrow">HOSPITAL PORTAL</span><h1>Create blood request</h1>{error&&<p className="notice">{error}</p>}<label>Required blood group<select name="bloodGroup" value={form.bloodGroup} onChange={change}>{["A+","A-","B+","B-","AB+","AB-","O+","O-"].map(g=><option key={g}>{g}</option>)}</select></label><label>Units required<input name="units" type="number" min="1" max="50" required value={form.units} onChange={change}/></label><label>City<input name="city" required value={form.city} onChange={change}/></label><label>Urgency<select name="urgency" value={form.urgency} onChange={change}><option value="normal">Normal</option><option value="urgent">Urgent</option><option value="critical">Critical</option></select></label><label>Notes (optional)<textarea name="notes" maxLength="500" value={form.notes} onChange={change}/></label><button className="btn primary full">Publish request</button></form></main>;
}

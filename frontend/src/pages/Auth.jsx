import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
const groups = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];
export function Login() {
 const { login } = useAuth(), nav = useNavigate(); const [form,setForm]=useState({email:"",password:""}),[error,setError]=useState("");
 async function submit(e){e.preventDefault();setError("");try{await login(form.email,form.password);nav("/dashboard");}catch(err){setError(err.message);}}
 return <main className="auth-wrap"><form className="panel auth" onSubmit={submit}><span className="eyebrow">WELCOME BACK</span><h1>Sign in</h1>{error&&<p className="error">{error}</p>}<label>Email<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Password<input type="password" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label><button className="btn primary full">Login</button><p>New here? <Link to="/register">Create an account</Link></p></form></main>;
}
export function Register() {
 const { register }=useAuth(),nav=useNavigate();const [form,setForm]=useState({name:"",email:"",password:"",phone:"",role:"donor",bloodGroup:"O+",city:"",lastDonationDate:""}),[error,setError]=useState("");
 function change(e){setForm({...form,[e.target.name]:e.target.value});}
 async function submit(e){e.preventDefault();setError("");try{await register({...form,lastDonationDate:form.lastDonationDate||null});nav("/dashboard");}catch(err){setError(err.message);}}
 return <main className="auth-wrap"><form className="panel auth" onSubmit={submit}><span className="eyebrow">JOIN LIFELINK</span><h1>Create account</h1>{error&&<p className="error">{error}</p>}<label>Full name<input name="name" required value={form.name} onChange={change}/></label><label>Email<input name="email" type="email" required value={form.email} onChange={change}/></label><label>Password (minimum 8 characters)<input name="password" type="password" minLength="8" required value={form.password} onChange={change}/></label><label>Phone<input name="phone" value={form.phone} onChange={change}/></label><label>Account type<select name="role" value={form.role} onChange={change}><option value="donor">Donor</option><option value="hospital">Hospital</option></select></label>{form.role==="donor"&&<><label>Blood group<select name="bloodGroup" value={form.bloodGroup} onChange={change}>{groups.map(g=><option key={g}>{g}</option>)}</select></label><label>City<input name="city" required value={form.city} onChange={change}/></label><label>Last donation date (leave blank if never donated)<input name="lastDonationDate" type="date" value={form.lastDonationDate} onChange={change}/></label></>}<button className="btn primary full">Create account</button><p>Already registered? <Link to="/login">Sign in</Link></p></form></main>;
}

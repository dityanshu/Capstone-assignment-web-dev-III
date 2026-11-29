import { useEffect, useState } from "react";
import { api } from "../services/api";
export default function Admin(){
 const [data,setData]=useState(null),[users,setUsers]=useState([]),[message,setMessage]=useState("");
 async function load(){try{const [s,u]=await Promise.all([api("/admin/stats"),api("/admin/users")]);setData(s);setUsers(u.users);}catch(e){setMessage(e.message);}}
 useEffect(()=>{load();},[]);
 async function toggle(user){try{await api(`/admin/users/${user._id}`,{method:"PATCH",body:JSON.stringify({isActive:!user.isActive})});load();}catch(e){setMessage(e.message);}}
 return <main className="container"><div className="page-heading"><div><span className="eyebrow">ADMINISTRATION</span><h1>System overview</h1></div></div>{message&&<p className="notice">{message}</p>}{data&&<><section className="stats">{Object.entries(data.totals).map(([k,v])=><article className="panel" key={k}><small>{k.toUpperCase()}</small><strong>{v}</strong></article>)}</section><section className="panel table-wrap"><h2>Donors by blood group</h2><div className="stats">{data.donorsByGroup.map(x=><div key={x._id}><b>{x._id}</b> · {x.count}</div>)}</div><h2>Requests by blood group</h2>{data.requestsByGroup.map(x=><p key={x._id}>{x._id}: {x.count} request(s), {x.units} unit(s)</p>)}</section></>}<section className="panel table-wrap"><h2>Manage users</h2><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Account</th><th>Action</th></tr></thead><tbody>{users.map(u=><tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{u.isActive?"Active":"Disabled"}</td><td><button className="btn secondary" onClick={()=>toggle(u)}>{u.isActive?"Disable":"Enable"}</button></td></tr>)}</tbody></table></section></main>;
}

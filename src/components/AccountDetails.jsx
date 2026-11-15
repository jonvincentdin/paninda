import {App,Avatar,Button,Form,Input,Modal,Space} from "antd";
import {LogoutOutlined} from "@ant-design/icons";
export default function AccountDetails({user,setUser,onSignOut,onNavigate}) {
  const {message}=App.useApp();
  if(!user)return null;
  const accountId = user.email?.toLowerCase() === "jamie@paninda.ph"
    ? "22222222-2222-4222-8222-222222222222"
    : "11111111-1111-4111-8111-111111111111";
  return <div className="pn-account"><div className="pn-section-heading"><div><h1>Your account</h1><p>Profile, account identity, and settings.</p></div><Avatar size={52} style={{background:"#e8f2ec",color:"#246647"}}>{user.name.split(" ").map(n=>n[0]).join("").slice(0,2)}</Avatar></div>
    <div className="pn-account-grid"><div><h2>Profile details</h2><p>Update the name shown across your account.</p></div><Form layout="vertical" initialValues={user} onFinish={values=>{setUser({...user,name:values.name.trim()});message.success("Profile updated.")}}><Form.Item name="name" label="Full name" rules={[{required:true,whitespace:true,message:"Enter your name."}]}><Input/></Form.Item><Space wrap><Button type="primary" htmlType="submit">Save profile</Button><Button onClick={()=>Modal.info({title:"Change email",content:`Current email: ${user.email}. Continue to verify your new address.`})}>Change email</Button></Space></Form></div>
    <div className="pn-account-grid"><div><h2>Account identity</h2><p>Share this account reference with a store owner.</p></div><div><Input aria-label="Account ID" readOnly value={accountId}/><Button style={{marginTop:12}} onClick={async()=>{try{await navigator.clipboard.writeText(accountId);message.success("Account ID copied.")}catch{message.info("Select the account ID above to copy it.")}}}>Copy account ID</Button></div></div>
    <div className="pn-account-grid"><div><h2>Security and activity</h2><p>Manage account settings and history.</p></div><div><Space wrap><Button onClick={()=>onNavigate("set-password")}>Change password</Button><Button onClick={()=>onNavigate("purchases")}>Purchase history</Button><Button onClick={()=>onNavigate("settings")}>Settings</Button></Space><div style={{marginTop:20}}><Button icon={<LogoutOutlined/>} onClick={onSignOut}>Sign out</Button></div></div></div>
  </div>;
}

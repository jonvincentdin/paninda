import {useState} from "react";
import {Alert,Button,Form,Input,Space} from "antd";
import AuthLayout from "./AuthLayout.jsx";
export default function RecoveryPage({onNavigate,onSubmit}) {
  const [email,setEmail]=useState(""),[loading,setLoading]=useState(false),[error,setError]=useState("");
  const submit=async values=>{setLoading(true);setError("");try{await onSubmit(values.email);setEmail(values.email)}catch(problem){setError(problem.message||"Password recovery could not be started.")}finally{setLoading(false)}};
  return <AuthLayout title={email?"Check your email.":"Forgot your password?"} description={email?"Use the secure link in the recovery email to choose a new password.":"Enter your account email to receive a recovery link."} onNavigate={onNavigate}>
    {email?<div className="pn-recovery-result" role="status"><Alert type="success" showIcon title="Recovery email sent" description={`We sent password recovery instructions to ${email}.`}/><Space direction="vertical" style={{width:"100%",marginTop:20}}><Button block onClick={()=>onNavigate("login")}>Back to sign in</Button><Button block type="text" onClick={()=>setEmail("")}>Use another email</Button></Space></div>:<Form layout="vertical" size="large" onFinish={submit}>{error&&<Alert type="error" showIcon title="Could not send recovery email" description={error}/>}<Form.Item name="email" label="Email address" rules={[{required:true,message:"Enter your email address."},{type:"email",message:"Enter a valid email address."}]}><Input autoComplete="email" placeholder="you@example.com"/></Form.Item><Button type="primary" htmlType="submit" block loading={loading}>{loading?"Sending recovery email…":"Send recovery email"}</Button><Button type="link" onClick={()=>onNavigate("login")}>Back to sign in</Button></Form>}
  </AuthLayout>;
}

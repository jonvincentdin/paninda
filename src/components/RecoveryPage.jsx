import {useState} from "react";
import {Alert,Button,Form,Input,Space} from "antd";
import AuthLayout from "./AuthLayout.jsx";
export default function RecoveryPage({onNavigate}) {
  const [email,setEmail]=useState("");
  return <AuthLayout title={email?"Recovery request recorded.":"Forgot your password?"} description={email?"Use the recovery flow below. No email was sent.":"Enter your account email to review the recovery states."} onNavigate={onNavigate}>
    {email?<div className="pn-recovery-result" role="status"><Alert type="success" showIcon title="Check your email" description={`We sent password recovery instructions to ${email}.`}/><Space direction="vertical" style={{width:"100%",marginTop:20}}><Button type="primary" block onClick={()=>onNavigate("set-password")}>Continue</Button><Button block onClick={()=>onNavigate("login")}>Back to sign in</Button><Button block type="text" onClick={()=>setEmail("")}>Use another email</Button></Space></div>:<Form layout="vertical" size="large" onFinish={values=>setEmail(values.email)}><Form.Item name="email" label="Email address" rules={[{required:true,message:"Enter your email address."},{type:"email",message:"Enter a valid email address."}]}><Input autoComplete="email" placeholder="you@example.com"/></Form.Item><Button type="primary" htmlType="submit" block>Request password recovery</Button><Button type="link" onClick={()=>onNavigate("login")}>Back to sign in</Button></Form>}
  </AuthLayout>;
}

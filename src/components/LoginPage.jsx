import { Alert, Button, Form, Input, Segmented } from "antd";
import { ArrowRightOutlined } from "@ant-design/icons";
import { useState } from "react";
import AuthLayout from "./AuthLayout.jsx";
export default function LoginPage({
  role,
  onRoleChange,
  onNavigate,
  onSubmit,
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const submit = async (values) => {
    setSubmitting(true);
    setError("");
    try {
      await onSubmit(values);
    } catch (problem) {
      setError(problem.message || "Sign in failed. Check your details and try again.");
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <AuthLayout
      title="Welcome back."
      description="Sign in to keep your neighborhood close."
      onNavigate={onNavigate}
    >
      <div className="pn-auth-role">
        <span>Account type</span>
        <Segmented
          aria-label="Account type"
          value={role}
          onChange={onRoleChange}
          options={[
            { value: "customer", label: "Customer" },
            { value: "seller", label: "Seller" },
          ]}
        />
      </div>
      <p className="pn-auth-role-note">Choose the account type registered to this email. Customer and Seller accounts are separate.</p>
      <Form
        name="pn-login"
        layout="vertical"
        requiredMark={false}
        size="large"
        onFinish={submit}
      >
        {error && <Alert type="error" showIcon title="Could not sign in" description={error} />}
        <Form.Item
          name="email"
          label="Email address"
          rules={[
            { required: true, message: "Enter your email address." },
            { type: "email", message: "Enter a valid email address." },
          ]}
        >
          <Input autoComplete="email" placeholder="you@example.com" />
        </Form.Item>
        <Form.Item
          name="password"
          label="Password"
          rules={[
            { required: true, message: "Enter your password." },
            { min: 12, message: "Use at least 12 characters." },
          ]}
        >
          <Input.Password
            autoComplete="current-password"
            placeholder="At least 12 characters"
          />
        </Form.Item>
        <div className="pn-auth-recovery">
          <Button type="link" onClick={() => onNavigate("forgot-password")}>
            Forgot password?
          </Button>
        </div>
        <Button
          type="primary"
          htmlType="submit"
          block
          icon={<ArrowRightOutlined />}
          iconPlacement="end"
          loading={submitting}
        >
          {submitting ? "Signing in…" : "Sign in"}
        </Button>
      </Form>
      <p className="pn-auth-route-link">
        New to Paninda?{" "}
        <Button type="link" onClick={() => onNavigate("signup")}>
          Create an account
        </Button>
      </p>
      <Button type="link" onClick={() => onNavigate("home")}>Continue browsing</Button>
    </AuthLayout>
  );
}

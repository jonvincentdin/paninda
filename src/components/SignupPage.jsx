import { Alert, Button, Form, Input, Segmented } from "antd";
import { ArrowRightOutlined } from "@ant-design/icons";
import {useState} from "react";
import AuthLayout from "./AuthLayout.jsx";
export default function SignupPage({
  role,
  onRoleChange,
  onNavigate,
  onSubmit,
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const submit = async values => {
    setSubmitting(true); setError("");
    try { await onSubmit(values); }
    catch (problem) { setError(problem.message || "Account creation failed. Try again."); }
    finally { setSubmitting(false); }
  };
  return (
    <AuthLayout
      title="Create your account."
      description="A few details, and you’re ready to explore."
      onNavigate={onNavigate}
    >
      <div className="pn-auth-role">
        <span>Choose your view</span>
        <Segmented
          aria-label="Account view"
          value={role}
          onChange={onRoleChange}
          options={[
            { value: "customer", label: "Customer" },
            { value: "seller", label: "Seller" },
          ]}
        />
      </div>
      <Form
        name="pn-signup"
        layout="vertical"
        requiredMark={false}
        size="large"
        onFinish={submit}
      >
        {error && <Alert type="error" showIcon title="Could not create account" description={error} />}
        <Form.Item
          name="name"
          label="Full name"
          rules={[
            { required: true, whitespace: true, message: "Enter your name." },
          ]}
        >
          <Input placeholder="Alex Reyes" autoComplete="name" />
        </Form.Item>
        <Form.Item
          name="email"
          label="Email address"
          rules={[
            { required: true, message: "Enter your email address." },
            { type: "email", message: "Enter a valid email address." },
          ]}
        >
          <Input placeholder="you@example.com" autoComplete="email" />
        </Form.Item>
        <Form.Item
          name="password"
          label="Password"
          rules={[
            { required: true, message: "Enter your password." },
            { min: 8, message: "Use at least 8 characters." },
          ]}
        >
          <Input.Password
            placeholder="At least 8 characters"
            autoComplete="new-password"
          />
        </Form.Item>
        <Form.Item
          name="confirm"
          label="Confirm password"
          dependencies={["password"]}
          rules={[
            { required: true, message: "Confirm your password." },
            ({ getFieldValue }) => ({
              validator: (_, value) =>
                !value || value === getFieldValue("password")
                  ? Promise.resolve()
                  : Promise.reject(new Error("Your passwords must match.")),
            }),
          ]}
        >
          <Input.Password
            placeholder="Enter your password again"
            autoComplete="new-password"
          />
        </Form.Item>
        <Button
          type="primary"
          block
          htmlType="submit"
          icon={<ArrowRightOutlined />}
          iconPlacement="end"
          loading={submitting}
        >
          {submitting ? "Creating account…" : "Create account"}
        </Button>
      </Form>
      <p className="pn-auth-route-link">
        Already have an account?{" "}
        <Button type="link" onClick={() => onNavigate("login")}>
          Sign in
        </Button>
      </p>
    </AuthLayout>
  );
}

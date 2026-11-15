import { Button, Form, Input, Select } from "antd";
import { accountIdKey, addStoreMember } from "../team.js";

export default function TeamMemberForm({team, storeId, onAdd, onAddAccount}) {
  const [form] = Form.useForm();
  const accountId = Form.useWatch("accountId", form);
  const account = accountId
    ? team.find((member) => accountIdKey(member.accountId) === accountIdKey(accountId))
    : null;
  return <Form name="pn-team" className="pn-team-member-form" form={form} layout="vertical" onFinish={async values => {
    if (onAddAccount) {await onAddAccount(values); return;}
    const result = addStoreMember(team, storeId, values);
    if (result.error) form.setFields([{name: result.field, errors: [result.error]}]);
    else onAdd(result.team);
  }}>
    <p className="pn-modal-intro">Add an existing Paninda account to this shop using its account ID.</p>
    <Form.Item name="accountId" label="Account ID" extra={account ? `${account.name} · ${account.email}` : "Enter the member’s Paninda account UUID."} rules={[{required: true, message: "Enter an account ID."}]}><Input autoComplete="off" placeholder="Account UUID" maxLength={36}/></Form.Item>
    <Form.Item name="role" label="Store role" rules={[{required: true, message: "Choose a role."}]}><Select options={["Manager", "Staff"].map(value => ({value, label: value}))}/></Form.Item>
    <Button block type="primary" htmlType="submit">Add existing account</Button>
  </Form>;
}

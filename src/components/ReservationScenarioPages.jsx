import { useState } from "react";
import { Alert, App, Button, Input, InputNumber, Result, Space, Tag } from "antd";
import { peso } from "../data.js";
import { PageHead } from "./CompletionPages.jsx";

const sampleLines = [
  { name: "Jasmine Rice", requested: 2, confirmed: 2, price: 58 },
  { name: "Instant Noodles", requested: 3, confirmed: 3, price: 15 },
  { name: "Bottled Water", requested: 1, confirmed: 1, price: 20 },
];

function Line({ name, requested, confirmed, price, note }) {
  return <div className="pn-completion-line"><div><strong>{name}</strong><small>Requested {requested} · Confirmed {confirmed}{note && ` · ${note}`}</small></div><strong>{peso(confirmed * price)}</strong></div>;
}

function Proposal({ partial, completion, update, navigate }) {
  const decision = partial ? completion.partialDecision : completion.proposalDecision;
  const lines = partial
    ? [{ ...sampleLines[0] }, { ...sampleLines[1], confirmed: 2 }, { ...sampleLines[2], confirmed: 0, note: "unavailable" }]
    : [{ ...sampleLines[0] }, { ...sampleLines[1], confirmed: 2 }, { name: "Purified Water", requested: 1, confirmed: 1, price: 18, note: "replaces Bottled Water" }];
  const total = partial ? 146 : 164;
  const respond = (next) => update(partial
    ? { partialDecision: next, reservationScenario: next === "accepted" ? "Accepted" : "Declined" }
    : { proposalDecision: next, reservationScenario: next === "accepted" ? "Accepted" : "Declined" });
  return <div className="pn-completion"><PageHead title={partial ? "Review partial fulfillment" : "Review the store’s proposed changes"} description="Reservation R-1001 · Santos Corner Store · Review each change before responding."/>
    <div className="pn-completion-grid"><section className="pn-completion-panel"><h2>Originally requested</h2>{sampleLines.map((item) => <Line key={item.name} {...item}/>) }<div className="pn-completion-total"><span>Original total</span><strong>{peso(181)}</strong></div></section>
      <section className="pn-completion-panel"><h2>{partial ? "Available items" : "Proposed items"}</h2>{lines.map((item) => <Line key={item.name} {...item}/>) }<div className="pn-completion-total"><span>Revised total</span><strong>{peso(total)}</strong></div></section></div>
    {decision ? <Alert type={decision === "accepted" ? "success" : "info"} showIcon title={decision === "accepted" ? "Changes accepted" : "Changes declined"} description="Reservation R-1001 has been updated."/> : <Space wrap className="pn-completion-actions"><Button type="primary" onClick={() => respond("accepted")}>{partial ? "Accept available items" : "Accept proposed changes"}</Button><Button onClick={() => respond("declined")}>Decline changes</Button></Space>}
    <Button type="link" onClick={() => navigate("reservations")}>Open R-1001 details</Button>
  </div>;
}

function SellerReview({ completion, update, navigate }) {
  const { modal, message } = App.useApp();
  const [rice, setRice] = useState(2);
  const [noodles, setNoodles] = useState(3);
  const [water, setWater] = useState(1);
  const [note, setNote] = useState("");
  const total = rice * 58 + noodles * 15 + water * 20;
  const changed = rice !== 2 || noodles !== 3 || water !== 1;
  const status = completion.reservationScenario || "Pending review";
  const closed = ["Completed", "Declined", "Cancelled"].includes(status);
  const setStatus = (next) => {
    update({ reservationScenario: next });
    message.success(`R-1001 is now ${next.toLowerCase()}.`);
  };
  const confirmPickup = () => modal.confirm({ title: "Complete this pickup?", content: `Confirm collection of ${peso(total)}.`, okText: "Complete pickup", onOk: () => setStatus("Completed") });
  const rows = [["Jasmine Rice", 2, rice, setRice, 58], ["Instant Noodles", 3, noodles, setNoodles, 15], ["Bottled Water", 1, water, setWater, 20]];
  return <div className="pn-completion"><PageHead title="Review reservation R-1001" description="Santos Corner Store · Alex Reyes · Pickup 6 Nov 2026, 5:00–6:00 PM"/>
    <div className="pn-completion-grid"><section className="pn-completion-panel"><h2>Requested and confirmed</h2>{rows.map(([name, requested, current, set, price]) => <div className="pn-completion-line" key={name}><span><strong>{name}</strong><small>Requested {requested} · {peso(price)} each</small></span><InputNumber aria-label={`Confirmed quantity for ${name}`} min={0} max={requested} precision={0} value={current} disabled={status !== "Pending review"} onChange={(next) => set(next ?? 0)}/><strong>{peso(current * price)}</strong></div>)}<div className="pn-completion-total"><span>Confirmed total</span><strong>{peso(total)}</strong></div><p className="pn-fine">These are display snapshots. No real stock has been held or deducted.</p></section>
      <section className="pn-completion-panel"><h2>Decision and customer message</h2><Input.TextArea aria-label="Message to customer" value={note} onChange={(event) => setNote(event.target.value)} rows={4} maxLength={300} disabled={status !== "Pending review"} placeholder="Explain an unavailable item or proposed alternative"/><Tag color={closed ? "default" : status === "Ready for pickup" ? "green" : "gold"}>{status}</Tag>
        {closed ? <Alert type="info" showIcon title={`${status} is a terminal snapshot`} description="This closed reservation cannot be accepted, reopened, or marked ready through ordinary review actions."/> : <Space wrap className="pn-completion-actions">
          {status === "Pending review" && <><Button type="primary" disabled={changed} onClick={() => setStatus("Accepted")}>Accept request</Button><Button disabled={!changed || !note.trim()} onClick={() => setStatus("Changes proposed")}>Propose changes</Button><Button onClick={() => navigate("reservation-proposal")}>Select alternative</Button><Button danger onClick={() => modal.confirm({ title: "Decline this request?", onOk: () => setStatus("Declined") })}>Decline request</Button></>}
          {status === "Changes proposed" && <><Alert type="warning" showIcon title="Waiting for customer decision" description="Ready for pickup stays unavailable until the customer accepts the proposed changes."/><Button onClick={() => navigate("reservation-proposal")}>Open customer decision</Button></>}
          {status === "Accepted" && <Button type="primary" onClick={() => setStatus("Ready for pickup")}>Mark ready for pickup</Button>}
          {status === "Ready for pickup" && <Button type="primary" onClick={confirmPickup}>Complete pickup</Button>}
        </Space>}
      </section></div><Button type="link" onClick={() => navigate("seller/reservations")}>Store reservations</Button>
  </div>;
}

export default function ReservationScenarioPages({ page, navigate, completion, update }) {
  if (page === "reservation-submitted") return <Result status="success" title="Reservation submitted" subTitle="R-1001 · Pending review" extra={<Space wrap><Button type="primary" onClick={() => navigate("reservations")}>Open R-1001 details</Button><Button onClick={() => navigate("stores")}>Explore stores</Button></Space>}/>;
  if (page === "reservation-proposal") return <Proposal partial={false} completion={completion} update={update} navigate={navigate}/>;
  if (page === "reservation-partial") return <Proposal partial completion={completion} update={update} navigate={navigate}/>;
  return <SellerReview completion={completion} update={update} navigate={navigate}/>;
}

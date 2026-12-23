import type { Metadata } from "next";
import { ORDERS } from "@/lib/site";

export const metadata: Metadata = {
  title: "我的订单",
};

export default function OrdersPage() {
  return (
    <section className="orders">
      <div className="page-title">
        <div className="eyebrow">YOUR WORKSPACE</div>
        <h1>我的订单</h1>
        <p>查看报价、制作进度与物流信息。</p>
      </div>
      {ORDERS.map((order) => (
        <div className="order" key={order.title}>
          <div className="thumb">{order.icon}</div>
          <div className="order-info">
            <b>{order.title}</b>
            <p>{order.meta}</p>
          </div>
          <span className="status" style={order.statusStyle}>
            {order.status}
          </span>
        </div>
      ))}
      <p className="sub">
        以上为演示订单。正式版将提供真实账号、报价单、付款确认、版本确认与物流记录。
      </p>
    </section>
  );
}

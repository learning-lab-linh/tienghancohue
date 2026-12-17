"use client";

import { ArrowUpRight, MapPin, Phone, X } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";

export function SupportCenter() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  function openDialog() {
    dialogRef.current?.showModal();
  }

  return (
    <>
      <button
        aria-haspopup="dialog"
        aria-label="Mở thông tin liên hệ"
        className="support-center-trigger"
        onClick={openDialog}
        type="button"
      >
        <Phone aria-hidden="true" />
        <span>Liên hệ ngay</span>
      </button>

      <dialog
        aria-labelledby="contact-dialog-title"
        className="support-center-dialog contact-dialog"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        ref={dialogRef}
      >
        <div className="contact-dialog-panel">
          <header className="contact-dialog-header">
            <div>
              <small>TIẾNG HÀN THU HUẾ</small>
              <h2 id="contact-dialog-title">Liên hệ ngay</h2>
            </div>
            <form method="dialog">
              <button aria-label="Đóng thông tin liên hệ" type="submit"><X aria-hidden="true" /></button>
            </form>
          </header>

          <div className="contact-dialog-body">
            <div className="contact-dialog-intro">
              <Image className="contact-dialog-logo" src="/brand/tienghancohue-logo.jpg" alt="Tiếng Hàn Thu Huế" width={92} height={92} />
              <div>
                <h3>Học tiếng Hàn cùng Thu Huế</h3>
                <p>Để lại một cuộc gọi, chúng mình sẽ tư vấn lộ trình học phù hợp với bạn.</p>
              </div>
              <Image className="contact-dialog-illustration" src="/brand/contact-books.png" alt="Sách và mũ tốt nghiệp" width={140} height={110} />
            </div>

            <div className="contact-dialog-cards">
              <a className="contact-dialog-card contact-dialog-phone" href="tel:0774209999">
                <span className="contact-dialog-card-icon"><Phone aria-hidden="true" /></span>
                <span><small>LIÊN HỆ TRỰC TIẾP CÔ HUẾ</small><strong>0774 209 999</strong><em>Gọi để được tư vấn ngay</em></span>
                <ArrowUpRight aria-hidden="true" />
              </a>
              <div className="contact-dialog-card">
                <span className="contact-dialog-card-icon"><MapPin aria-hidden="true" /></span>
                <span><small>ĐƠN VỊ</small><strong>Tiếng Hàn Thu Huế</strong><em>Luyện thi TOPIK và học tiếng Hàn</em></span>
              </div>
            </div>

            <p className="contact-dialog-note">Sẵn sàng đồng hành cùng bạn trên hành trình chinh phục tiếng Hàn.</p>
          </div>
        </div>
      </dialog>
    </>
  );
}

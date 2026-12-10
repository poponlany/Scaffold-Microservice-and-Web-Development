# Week 7 Authentication Plan

สถานะ: PROPOSED — local teaching fixture only

> ผลในตารางนี้เป็น "ผลที่คาด" จากการออกแบบ ไม่ใช่ผลรันจริง (ผลรันจริงบันทึกใน Act 3)

## ตารางกรณีทดสอบ (2 endpoint × 4 กรณี)

| # | Endpoint | Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน | เหตุผล |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `GET /api/v1/week7/demo/products` | ไม่มี cookie | ไม่มี | **401** | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า | ยืนยันตัวตนไม่ได้ |
| 2 | `GET /api/v1/week7/demo/products` | `demo_session=unknown` | ไม่มี | **401** | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า | ไม่พบ session |
| 3 | `GET /api/v1/week7/demo/products` | `demo_session=week7-test-buyer` | buyer-01 / buyer | **200** | `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` | ข้อมูล admin audit | buyer มีสิทธิ์ดูรายการสินค้า |
| 4 | `GET /api/v1/week7/demo/products` | `demo_session=week7-test-admin` | admin-01 / admin | **200** | `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` | ข้อมูล admin audit จาก endpoint นี้ | admin มีสิทธิ์ดูรายการสินค้า |
| 5 | `GET /api/v1/week7/demo/admin/audit` | ไม่มี cookie | ไม่มี | **401** | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit | ยืนยันตัวตนไม่ได้ |
| 6 | `GET /api/v1/week7/demo/admin/audit` | `demo_session=unknown` | ไม่มี | **401** | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit | ไม่พบ session |
| 7 | `GET /api/v1/week7/demo/admin/audit` | `demo_session=week7-test-buyer` | buyer-01 / buyer | **403** | `{"error":{"code":"FORBIDDEN"}}` | ข้อมูล admin audit | รู้ตัวตนแล้วแต่ไม่มีสิทธิ์ (403 ไม่ใช่ 401) |
| 8 | `GET /api/v1/week7/demo/admin/audit` | `demo_session=week7-test-admin` | admin-01 / admin | **200** | `{"data":{"allowed":true}}` | ข้อมูลอื่นนอกขอบเขต | admin มีสิทธิ์ |

## หลักการที่ใช้

- ตรวจตัวตน (`currentUser`) ก่อน แล้วจึงตรวจ role
- 401 = ยังไม่รู้ว่าผู้เรียกเป็นใคร (ไม่มี cookie หรือ session ไม่รู้จัก)
- 403 = รู้ตัวตนแล้ว แต่ role ไม่มีสิทธิ์ทำรายการนั้น
- ไม่เชื่อ role ที่ client ส่งมาเอง (เช่น `?role=admin` หรือ request body) ใช้เฉพาะ role จาก session ฝั่ง server
- Session ID ในตารางเป็นค่าสำหรับฝึกที่เดาได้ ห้ามใช้กับผู้ใช้จริง
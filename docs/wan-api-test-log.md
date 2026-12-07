# 接口自测记录（Apifox / Postman 等价自测）

- 测试人：万逸泽（24001010412）
- 测试时间：2026/12/7 15:51:21
- 测试地址：http://localhost:3000

### 1. 健康检查
- 请求：`GET /api/health`
- HTTP 状态码：200，业务码：0，message：ok
- 响应示例：```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "status": "up",
    "time": "2026-12-07T07:51:21.120Z"
  }
}
```
- 结论：通过

### 2. 快递公司列表（分类）
- 请求：`GET /api/companies`
- HTTP 状态码：200，业务码：0，message：ok
- 响应示例：```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "wan_id": 1,
        "wan_name": "顺丰速运",
        "wan_code": "SF",
        "wan_logo": "",
        "wan_phone": "95538",
        "wan_desc": "顺丰速运，国内直营时效件标杆，次日达覆盖全国主要城市。",
        "wan_sort": 1,
        "wan_parcel_count": 9
      },
      {
        "wan_id": 2,
        "wan_name": "中通快递",
        "wan_code": "ZTO",
        "wan_logo": "",
        "wan_phone": "95311",
        "wan_desc": "中通快递，国内网点覆盖最广的加盟制快递之一，价格亲民。",
        "wan_sort": 2,
        "wan_parcel_count": 8
      },
      {
        "wan_id": 3,
        "wan_name": "圆通速递",
        "wan_code": "YTO",
        "wan_logo": "",
        "wan_phone": "95554",
        "wan_desc": "圆通速递，通达系主力，航空件与陆运件并行。",
        "wan_sort": 3,
        "wan_parcel_count": 7
      },
      {
        "wan_id": 4,
        "wan_name": "韵达快递",
        "wan_code": "YD",
        "wa
```
- 结论：通过

### 3. 包裹列表（分页）
- 请求：`GET /api/parcels?page=1&size=3`
- HTTP 状态码：200，业务码：0，message：ok
- 响应示例：```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "wan_id": 46,
        "wan_tracking_no": "SF000020261698",
        "wan_company_id": 1,
        "wan_user_id": 3,
        "wan_receiver_name": "张伟",
        "wan_receiver_phone": "13910203040",
        "wan_pickup_code": "02-07-2702",
        "wan_cabinet": "C-03-08",
        "wan_status": "picked",
        "wan_weight": 11.1,
        "wan_size": "大件（5-20kg）",
        "wan_origin": "湖北省武汉市",
        "wan_cover": "parcel7.jpg",
        "wan_remark": "",
        "wan_in_time": "2026-12-07 14:58:00",
        "wan_out_time": "2026-12-08 16:58:00",
        "wan_created_at": "2026-12-06 08:58:00",
        "wan_company_name": "顺丰速运",
        "wan_company_code": "SF",
        "wan_company_phone": "95538",
        "wan_username": "zhangwei"
      },
      {
        "wan_id": 44,
        "wan_tracking_no": "JD000020261672"
```
- 结论：通过

### 4. 包裹列表（按快递公司筛选）
- 请求：`GET /api/parcels?page=1&size=2&companyId=1`
- HTTP 状态码：200，业务码：0，message：ok
- 响应示例：```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "wan_id": 46,
        "wan_tracking_no": "SF000020261698",
        "wan_company_id": 1,
        "wan_user_id": 3,
        "wan_receiver_name": "张伟",
        "wan_receiver_phone": "13910203040",
        "wan_pickup_code": "02-07-2702",
        "wan_cabinet": "C-03-08",
        "wan_status": "picked",
        "wan_weight": 11.1,
        "wan_size": "大件（5-20kg）",
        "wan_origin": "湖北省武汉市",
        "wan_cover": "parcel7.jpg",
        "wan_remark": "",
        "wan_in_time": "2026-12-07 14:58:00",
        "wan_out_time": "2026-12-08 16:58:00",
        "wan_created_at": "2026-12-06 08:58:00",
        "wan_company_name": "顺丰速运",
        "wan_company_code": "SF",
        "wan_company_phone": "95538",
        "wan_username": "zhangwei"
      },
      {
        "wan_id": 41,
        "wan_tracking_no": "SF000020261633"
```
- 结论：通过

### 5. 包裹详情（URL 传参 id）
- 请求：`GET /api/parcels/1`
- HTTP 状态码：200，业务码：0，message：ok
- 响应示例：```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "parcel": {
      "wan_id": 1,
      "wan_tracking_no": "JD000020261113",
      "wan_company_id": 6,
      "wan_user_id": 3,
      "wan_receiver_name": "张伟",
      "wan_receiver_phone": "13910203040",
      "wan_pickup_code": "02-02-1037",
      "wan_cabinet": "A-01-02",
      "wan_status": "pending",
      "wan_weight": 6.4,
      "wan_size": "中件（1-5kg）",
      "wan_origin": "浙江省杭州市",
      "wan_cover": "parcel2.jpg",
      "wan_remark": "",
      "wan_in_time": "2026-11-21 13:13:00",
      "wan_out_time": "",
      "wan_created_at": "2026-11-20 07:13:00",
      "wan_company_name": "京东物流",
      "wan_company_code": "JD",
      "wan_company_phone": "950616",
      "wan_username": "zhangwei"
    },
    "comments": [
      {
        "wan_id": 1,
        "wan_rating": 5,
        "wan_content": "取件很方便，扫码就能取，驿站小哥态度好。",
        "wan_reply": "",
```
- 结论：通过

### 6. 包裹搜索
- 请求：`GET /api/parcels/search?kw=顺丰&page=1&size=3`
- HTTP 状态码：200，业务码：0，message：ok
- 响应示例：```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "wan_id": 46,
        "wan_tracking_no": "SF000020261698",
        "wan_company_id": 1,
        "wan_user_id": 3,
        "wan_receiver_name": "张伟",
        "wan_receiver_phone": "13910203040",
        "wan_pickup_code": "02-07-2702",
        "wan_cabinet": "C-03-08",
        "wan_status": "picked",
        "wan_weight": 11.1,
        "wan_size": "大件（5-20kg）",
        "wan_origin": "湖北省武汉市",
        "wan_cover": "parcel7.jpg",
        "wan_remark": "",
        "wan_in_time": "2026-12-07 14:58:00",
        "wan_out_time": "2026-12-08 16:58:00",
        "wan_created_at": "2026-12-06 08:58:00",
        "wan_company_name": "顺丰速运",
        "wan_company_code": "SF",
        "wan_company_phone": "95538",
        "wan_username": "zhangwei"
      },
      {
        "wan_id": 41,
        "wan_tracking_no": "SF000020261633"
```
- 结论：通过

### 7. 按运单号查件
- 请求：`GET /api/parcels/track?no=JD000020261113`
- HTTP 状态码：200，业务码：0，message：ok
- 响应示例：```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "wan_id": 1,
        "wan_tracking_no": "JD000020261113",
        "wan_company_id": 6,
        "wan_user_id": 3,
        "wan_receiver_name": "张伟",
        "wan_receiver_phone": "13910203040",
        "wan_pickup_code": "02-02-1037",
        "wan_cabinet": "A-01-02",
        "wan_status": "pending",
        "wan_weight": 6.4,
        "wan_size": "中件（1-5kg）",
        "wan_origin": "浙江省杭州市",
        "wan_cover": "parcel2.jpg",
        "wan_remark": "",
        "wan_in_time": "2026-11-21 13:13:00",
        "wan_out_time": "",
        "wan_created_at": "2026-11-20 07:13:00",
        "wan_company_name": "京东物流",
        "wan_company_code": "JD",
        "wan_company_phone": "950616",
        "wan_username": "zhangwei"
      }
    ],
    "total": 1,
    "no": "JD000020261113"
  }
}
```
- 结论：通过

### 8. 登录（管理员）
- 请求：`POST /api/auth/login`
- 请求体：`{"username":"wan_admin","password":"123456"}`
- HTTP 状态码：200，业务码：0，message：登录成功
- 响应示例：```json
{
  "code": 0,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ3YW5JZCI6MSwid2FuVXNlcm5hbWUiOiJ3YW5fYWRtaW4iLCJ3YW5Sb2xlIjoiYWRtaW4iLCJpYXQiOjE3OTY2Mjk4ODEsImV4cCI6MTc5NzIzNDY4MX0._CyJhzeEJnjdhdgRMdh72ncvEgZKFPT0ptCPMArZLjk",
    "user": {
      "wan_id": 1,
      "wan_username": "wan_admin",
      "wan_realname": "万逸泽",
      "wan_phone": "13841100412",
      "wan_email": "wanyize@wan-station.cn",
      "wan_address": "辽宁省大连市甘井子区软件园路 8 号",
      "wan_role": "admin"
    }
  }
}
```
- 结论：通过

### 9. 获取当前登录用户
- 请求：`GET /api/auth/me`
- 请求头：`Authorization: Bearer <token>`
- HTTP 状态码：200，业务码：0，message：ok
- 响应示例：```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "user": {
      "wan_id": 1,
      "wan_username": "wan_admin",
      "wan_realname": "万逸泽",
      "wan_phone": "13841100412",
      "wan_email": "wanyize@wan-station.cn",
      "wan_address": "辽宁省大连市甘井子区软件园路 8 号",
      "wan_role": "admin",
      "wan_status": 1
    }
  }
}
```
- 结论：通过

### 10. 我的包裹
- 请求：`GET /api/parcels/mine?page=1&size=3`
- 请求头：`Authorization: Bearer <token>`
- HTTP 状态码：200，业务码：0，message：ok
- 响应示例：```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [],
    "total": 0,
    "page": 1,
    "size": 3,
    "totalPages": 0
  }
}
```
- 结论：通过

### 11. 我的收藏
- 请求：`GET /api/favorites`
- 请求头：`Authorization: Bearer <token>`
- HTTP 状态码：200，业务码：0，message：ok
- 响应示例：```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [],
    "total": 0
  }
}
```
- 结论：通过

### 12. 提交评价
- 请求：`POST /api/comments`
- 请求体：`{"parcelId":1,"rating":5,"content":"接口自测：取件很方便，服务很好！"}`
- 请求头：`Authorization: Bearer <token>`
- HTTP 状态码：200，业务码：0，message：评价提交成功
- 响应示例：```json
{
  "code": 0,
  "message": "评价提交成功",
  "data": {
    "comment": {
      "wan_id": 18,
      "wan_parcel_id": 1,
      "wan_rating": 5,
      "wan_content": "接口自测：取件很方便，服务很好！",
      "wan_reply": "",
      "wan_created_at": "2026-12-07 15:51:21",
      "wan_username": "wan_admin",
      "wan_realname": "万逸泽"
    }
  }
}
```
- 结论：通过

### 13. 评价列表
- 请求：`GET /api/comments?size=3`
- HTTP 状态码：200，业务码：0，message：ok
- 响应示例：```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "wan_id": 18,
        "wan_parcel_id": 1,
        "wan_user_id": 1,
        "wan_rating": 5,
        "wan_content": "接口自测：取件很方便，服务很好！",
        "wan_reply": "",
        "wan_created_at": "2026-12-07 15:51:21",
        "wan_username": "wan_admin",
        "wan_realname": "万逸泽",
        "wan_tracking_no": "JD000020261113"
      },
      {
        "wan_id": 16,
        "wan_parcel_id": 46,
        "wan_user_id": 8,
        "wan_rating": 5,
        "wan_content": "客服回复很快，问题当天就解决了。",
        "wan_reply": "",
        "wan_created_at": "2026-12-05 09:00:00",
        "wan_username": "sunli",
        "wan_realname": "孙丽",
        "wan_tracking_no": "SF000020261698"
      },
      {
        "wan_id": 15,
        "wan_parcel_id": 43,
        "wan_user_id": 7,
        "wan_rating": 5,
        "wan_content": "夜间取件也开放，很赞。",
  
```
- 结论：通过

### 14. 未登录访问后台接口（应被拦截）
- 请求：`GET /api/admin/parcels`
- HTTP 状态码：401，业务码：401，message：未登录，请先登录
- 响应示例：```json
{
  "code": 401,
  "message": "未登录，请先登录",
  "data": null
}
```
- 结论：通过

### 15. 仪表盘统计（图表数据来源）
- 请求：`GET /api/admin/stats/overview`
- 请求头：`Authorization: Bearer <token>`
- HTTP 状态码：200，业务码：0，message：ok
- 响应示例：```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "totals": {
      "wan_parcel_total": 48,
      "wan_parcel_pending": 20,
      "wan_parcel_picked": 14,
      "wan_user_total": 11,
      "wan_company_total": 8,
      "wan_comment_total": 17,
      "wan_comment_avg": 4.3
    },
    "byCompany": [
      {
        "wan_name": "顺丰速运",
        "wan_count": 9
      },
      {
        "wan_name": "中通快递",
        "wan_count": 8
      },
      {
        "wan_name": "圆通速递",
        "wan_count": 7
      },
      {
        "wan_name": "韵达快递",
        "wan_count": 6
      },
      {
        "wan_name": "申通快递",
        "wan_count": 6
      },
      {
        "wan_name": "京东物流",
        "wan_count": 5
      },
      {
        "wan_name": "邮政 EMS",
        "wan_count": 4
      },
      {
        "wan_name": "极兔速递",
        "wan_count": 3
      }
    ],
    "byStatus": [
      {
        "wan_status": "
```
- 结论：通过

### 16. 后台包裹列表（搜索 + 分页）
- 请求：`GET /api/admin/parcels?page=1&size=3&kw=万逸泽`
- 请求头：`Authorization: Bearer <token>`
- HTTP 状态码：200，业务码：0，message：ok
- 响应示例：```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "wan_id": 45,
        "wan_tracking_no": "YTO000020261685",
        "wan_company_id": 3,
        "wan_user_id": 2,
        "wan_receiver_name": "万逸泽",
        "wan_receiver_phone": "13841100412",
        "wan_pickup_code": "01-06-2665",
        "wan_cabinet": "C-01-02",
        "wan_status": "picked",
        "wan_weight": 3.4,
        "wan_size": "中件（1-5kg）",
        "wan_origin": "四川省成都市",
        "wan_cover": "parcel6.jpg",
        "wan_remark": "易碎品，请轻拿轻放",
        "wan_in_time": "2026-12-07 09:45:00",
        "wan_out_time": "2026-12-08 11:45:00",
        "wan_created_at": "2026-12-06 03:45:00",
        "wan_company_name": "圆通速递",
        "wan_company_code": "YTO",
        "wan_username": "wanyize"
      },
      {
        "wan_id": 36,
        "wan_tracking_no": "JT000020261568",
        "wan_company_id": 8
```
- 结论：通过

### 17. 后台新增包裹
- 请求：`POST /api/admin/parcels`
- 请求体：`{"wan_tracking_no":"TEST1796629881351","wan_company_id":1,"wan_receiver_name":"测试收件人","wan_receiver_phone":"13800000000","wan_pickup_code":"01-01-0001","wan_cabinet":"A-01-01","wan_status":"pending","wan_weight":2.5,"wan_size":"中件（1-5kg）","wan_origin":"测试寄件地","wan_cover":"parcel1.jpg","wan_remark":"接口自测新增"}`
- 请求头：`Authorization: Bearer <token>`
- HTTP 状态码：200，业务码：0，message：新增成功
- 响应示例：```json
{
  "code": 0,
  "message": "新增成功",
  "data": {
    "row": {
      "wan_id": 50,
      "wan_tracking_no": "TEST1796629881351",
      "wan_company_id": 1,
      "wan_user_id": null,
      "wan_receiver_name": "测试收件人",
      "wan_receiver_phone": "13800000000",
      "wan_pickup_code": "01-01-0001",
      "wan_cabinet": "A-01-01",
      "wan_status": "pending",
      "wan_weight": 2.5,
      "wan_size": "中件（1-5kg）",
      "wan_origin": "测试寄件地",
      "wan_cover": "parcel1.jpg",
      "wan_remark": "接口自测新增",
      "wan_in_time": "2026-12-07 15:51:21",
      "wan_out_time": "",
      "wan_created_at": "2026-12-07 15:51:21"
    }
  }
}
```
- 结论：通过

### 18. 后台修改包裹
- 请求：`PUT /api/admin/parcels/50`
- 请求体：`{"wan_status":"picked","wan_remark":"接口自测已修改"}`
- 请求头：`Authorization: Bearer <token>`
- HTTP 状态码：200，业务码：0，message：修改成功
- 响应示例：```json
{
  "code": 0,
  "message": "修改成功",
  "data": {
    "row": {
      "wan_id": 50,
      "wan_tracking_no": "TEST1796629881351",
      "wan_company_id": 1,
      "wan_user_id": null,
      "wan_receiver_name": "测试收件人",
      "wan_receiver_phone": "13800000000",
      "wan_pickup_code": "01-01-0001",
      "wan_cabinet": "A-01-01",
      "wan_status": "picked",
      "wan_weight": 2.5,
      "wan_size": "中件（1-5kg）",
      "wan_origin": "测试寄件地",
      "wan_cover": "parcel1.jpg",
      "wan_remark": "接口自测已修改",
      "wan_in_time": "2026-12-07 15:51:21",
      "wan_out_time": "",
      "wan_created_at": "2026-12-07 15:51:21"
    }
  }
}
```
- 结论：通过

### 19. 后台删除包裹
- 请求：`DELETE /api/admin/parcels/50`
- 请求头：`Authorization: Bearer <token>`
- HTTP 状态码：200，业务码：0，message：删除成功
- 响应示例：```json
{
  "code": 0,
  "message": "删除成功",
  "data": {
    "id": 50
  }
}
```
- 结论：通过

### 20. 后台快递公司列表
- 请求：`GET /api/admin/companies?page=1&size=3`
- 请求头：`Authorization: Bearer <token>`
- HTTP 状态码：200，业务码：0，message：ok
- 响应示例：```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "wan_id": 1,
        "wan_name": "顺丰速运",
        "wan_code": "SF",
        "wan_logo": "",
        "wan_phone": "95538",
        "wan_desc": "顺丰速运，国内直营时效件标杆，次日达覆盖全国主要城市。",
        "wan_sort": 1,
        "wan_status": 1,
        "wan_parcel_count": 9
      },
      {
        "wan_id": 2,
        "wan_name": "中通快递",
        "wan_code": "ZTO",
        "wan_logo": "",
        "wan_phone": "95311",
        "wan_desc": "中通快递，国内网点覆盖最广的加盟制快递之一，价格亲民。",
        "wan_sort": 2,
        "wan_status": 1,
        "wan_parcel_count": 8
      },
      {
        "wan_id": 3,
        "wan_name": "圆通速递",
        "wan_code": "YTO",
        "wan_logo": "",
        "wan_phone": "95554",
        "wan_desc": "圆通速递，通达系主力，航空件与陆运件并行。",
        "wan_sort": 3,
        "wan_status": 1,
        "wan_parcel_count": 7
      }
    ],
    "total": 
```
- 结论：通过

### 21. 后台用户列表
- 请求：`GET /api/admin/users?page=1&size=3`
- 请求头：`Authorization: Bearer <token>`
- HTTP 状态码：200，业务码：0，message：ok
- 响应示例：```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "wan_id": 1,
        "wan_username": "wan_admin",
        "wan_realname": "万逸泽",
        "wan_phone": "13841100412",
        "wan_email": "wanyize@wan-station.cn",
        "wan_address": "辽宁省大连市甘井子区软件园路 8 号",
        "wan_role": "admin",
        "wan_status": 1,
        "wan_created_at": "2026-12-07 15:48:08",
        "wan_parcel_count": 0
      },
      {
        "wan_id": 2,
        "wan_username": "wanyize",
        "wan_realname": "万逸泽",
        "wan_phone": "13841100412",
        "wan_email": "wanyize@wan-station.cn",
        "wan_address": "辽宁省大连市甘井子区软件园路 8 号",
        "wan_role": "user",
        "wan_status": 1,
        "wan_created_at": "2026-12-07 15:48:08",
        "wan_parcel_count": 5
      },
      {
        "wan_id": 3,
        "wan_username": "zhangwei",
        "wan_realname": "张伟",
        "wan_p
```
- 结论：通过

### 22. 后台评价列表
- 请求：`GET /api/admin/comments?page=1&size=3`
- 请求头：`Authorization: Bearer <token>`
- HTTP 状态码：200，业务码：0，message：ok
- 响应示例：```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "wan_id": 18,
        "wan_parcel_id": 1,
        "wan_user_id": 1,
        "wan_rating": 5,
        "wan_content": "接口自测：取件很方便，服务很好！",
        "wan_reply": "",
        "wan_created_at": "2026-12-07 15:51:21",
        "wan_username": "wan_admin",
        "wan_tracking_no": "JD000020261113"
      },
      {
        "wan_id": 16,
        "wan_parcel_id": 46,
        "wan_user_id": 8,
        "wan_rating": 5,
        "wan_content": "客服回复很快，问题当天就解决了。",
        "wan_reply": "",
        "wan_created_at": "2026-12-05 09:00:00",
        "wan_username": "sunli",
        "wan_tracking_no": "SF000020261698"
      },
      {
        "wan_id": 15,
        "wan_parcel_id": 43,
        "wan_user_id": 7,
        "wan_rating": 5,
        "wan_content": "夜间取件也开放，很赞。",
        "wan_reply": "",
        "wan_created_at": "2026-12-04 
```
- 结论：通过

### 23. 普通用户访问后台接口（应被拦截）
- 请求：`GET /api/admin/parcels`
- 请求头：`Authorization: Bearer <token>`
- HTTP 状态码：403，业务码：403，message：无管理员权限
- 响应示例：```json
{
  "code": 403,
  "message": "无管理员权限",
  "data": null
}
```
- 结论：通过

### 24. 大模型配置状态
- 请求：`GET /api/llm/status`
- HTTP 状态码：200，业务码：0，message：ok
- 响应示例：```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "configured": false,
    "model": "qwen-plus",
    "baseUrl": "https://dashscope.aliyuncs.com"
  }
}
```
- 结论：通过

### 25. 清理自测产生的评价（后台删除）
- 请求：`DELETE /api/admin/comments/18`
- 请求头：`Authorization: Bearer <token>`
- HTTP 状态码：200，业务码：0，message：删除成功
- 响应示例：```json
{
  "code": 0,
  "message": "删除成功",
  "data": {
    "id": 18
  }
}
```
- 结论：通过

---
**自测结果：通过 25 项，未通过 0 项**
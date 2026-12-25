import * as z from 'zod';
import { tool } from 'langchain';

const orderList = [
  {
    orderId: 'DEMO-001',
    found: true,
    status: '已发货',
  },
  {
    orderId: 'DEMO-002',
    found: true,
    status: '待付款',
  },
];

const get_order_status = tool(
  ({ orderId }) => {
    const orderIndex = orderList.findIndex((item) => item.orderId === orderId);
    // if (orderId === 'DEMO-ERROR') {
    //   throw new Error('工具执行失败');
    // }
    if (orderIndex !== -1) {
      return orderList[orderIndex];
    } else {
      return {
        orderId: orderId,
        found: false,
        message: `未找到订单${orderId}`,
      };
    }
  },
  {
    name: 'get_order_status',
    description: '通过订单ID，查询对应订单的状态',
    schema: z.object({
      orderId: z.string().trim().min(1).describe('订单ID'),
    }),
  },
);

export { get_order_status };

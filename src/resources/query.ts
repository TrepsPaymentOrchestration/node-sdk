import type { TrepsClient } from '../client.js';
import type {
  BinQueryRequest,
  BinQueryResponseData,
  CardQueryRequest,
  CardQueryResponseData,
  CustomerCommissionItemQueryResponseData,
  CustomerCommissionQueryResponseData,
  InstallmentQueryRequest,
  InstallmentQueryResponseData,
  OrderDetailQueryRequest,
  OrderDetailQueryResponseData,
  OrderReportQueryRequest,
  OrderReportQueryResponseData,
  TransactionDetailQueryRequest,
  TransactionDetailQueryResponseData,
  TransactionReportQueryRequest,
  TransactionReportQueryResponseData,
} from '../types/query.js';

/**
 * Read-only lookup/reporting operations: BIN lookups, transaction/order detail and reporting,
 * customer commission schemes, installment options, and saved-card search.
 */
export class QueryResource {
  constructor(private readonly client: TrepsClient) {}

  /** POST /api/references/bin — looks up card brand/network/country from its BIN. */
  bin(request: BinQueryRequest): Promise<BinQueryResponseData> {
    return this.client.request<BinQueryResponseData>('POST', '/api/references/bin', request);
  }

  /** POST /api/report/transaction-detail */
  transactionDetail(request: TransactionDetailQueryRequest): Promise<TransactionDetailQueryResponseData> {
    return this.client.request<TransactionDetailQueryResponseData>(
      'POST',
      '/api/report/transaction-detail',
      request,
    );
  }

  /** POST /api/report/transaction-report — paginated, filterable transaction list. */
  transactionReport(request: TransactionReportQueryRequest = {}): Promise<TransactionReportQueryResponseData> {
    return this.client.request<TransactionReportQueryResponseData>(
      'POST',
      '/api/report/transaction-report',
      request,
    );
  }

  /** POST /api/report/order-detail — requires `external_order_id` or `order_id`. */
  orderDetail(request: OrderDetailQueryRequest): Promise<OrderDetailQueryResponseData> {
    return this.client.request<OrderDetailQueryResponseData>('POST', '/api/report/order-detail', request);
  }

  /** POST /api/report/order-report — paginated, filterable order list. */
  orderReport(request: OrderReportQueryRequest = {}): Promise<OrderReportQueryResponseData> {
    return this.client.request<OrderReportQueryResponseData>('POST', '/api/report/order-report', request);
  }

  /** GET /api/commission/customercommission — lists your customer commission schemes. */
  customerCommissions(): Promise<CustomerCommissionQueryResponseData> {
    return this.client.request<CustomerCommissionQueryResponseData>(
      'GET',
      '/api/commission/customercommission',
    );
  }

  /**
   * GET /api/commission/customercommissionitemcode/{code} — per-card-network commission
   * rates for a scheme returned by `customerCommissions()`.
   */
  customerCommissionItems(code: string): Promise<CustomerCommissionItemQueryResponseData> {
    return this.client.request<CustomerCommissionItemQueryResponseData>(
      'GET',
      `/api/commission/customercommissionitemcode/${encodeURIComponent(code)}`,
    );
  }

  /** POST /api/commission/getinstallmentinfo — available installment options for a card/plan. */
  installments(request: InstallmentQueryRequest): Promise<InstallmentQueryResponseData> {
    return this.client.request<InstallmentQueryResponseData>(
      'POST',
      '/api/commission/getinstallmentinfo',
      request,
    );
  }

  /** POST /api/card/search — search saved/tokenized cards. */
  cards(request: CardQueryRequest): Promise<CardQueryResponseData> {
    return this.client.request<CardQueryResponseData>('POST', '/api/card/search', request);
  }
}

import handler from '@/pages/api/subscribe';
import { NextApiRequest, NextApiResponse } from 'next';

// Mock the Supabase client
const mockInsert = jest.fn((row: unknown) => ({ row, error: null }));

jest.mock('@/lib/supabase', () => ({
  getAdminClient: () => ({
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(() => ({ data: null })),
        })),
      })),
      insert: mockInsert,
    })),
  }),
}));

// Mock the rate limiter
jest.mock('@/lib/rateLimit', () => ({
  subscribeRateLimiter: {
    check: jest.fn().mockResolvedValue(undefined),
  },
}));

describe('/api/subscribe', () => {
  let mockReq: Partial<NextApiRequest>;
  let mockRes: Partial<NextApiResponse>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    mockInsert.mockClear();
    jsonMock = jest.fn();
    statusMock = jest.fn(() => ({ json: jsonMock }));

    mockReq = {
      method: 'POST',
      body: {},
      headers: {},
      socket: {
        remoteAddress: '127.0.0.1',
      } as any,
    };

    mockRes = {
      status: statusMock,
      json: jsonMock,
      setHeader: jest.fn(),
    };
  });

  it('should reject non-POST requests', async () => {
    mockReq.method = 'GET';

    await handler(mockReq as NextApiRequest, mockRes as NextApiResponse);

    expect(statusMock).toHaveBeenCalledWith(405);
    expect(jsonMock).toHaveBeenCalledWith({ error: 'Method not allowed' });
  });

  it('should validate email is required', async () => {
    mockReq.body = {};

    await handler(mockReq as NextApiRequest, mockRes as NextApiResponse);

    expect(statusMock).toHaveBeenCalledWith(400);
    expect(jsonMock).toHaveBeenCalledWith({ error: 'Valid email address is required' });
  });

  it('should validate email format', async () => {
    mockReq.body = {
      email: 'not-an-email',
    };

    await handler(mockReq as NextApiRequest, mockRes as NextApiResponse);

    expect(statusMock).toHaveBeenCalledWith(400);
    expect(jsonMock).toHaveBeenCalledWith({ error: 'Valid email address is required' });
  });

  it('should accept valid subscription', async () => {
    mockReq.body = {
      email: 'test@example.com',
    };

    await handler(mockReq as NextApiRequest, mockRes as NextApiResponse);

    expect(statusMock).toHaveBeenCalledWith(201);
    expect(jsonMock).toHaveBeenCalledWith({
      message: 'Successfully subscribed',
    });
  });

  it('should subscribe to article alerts only, whatever the request asks for', async () => {
    mockReq.body = {
      email: 'test@example.com',
      preferences: {
        weekly_newsletter: true,
        research_updates: true,
      },
    };

    await handler(mockReq as NextApiRequest, mockRes as NextApiResponse);

    expect(mockInsert).toHaveBeenCalledWith({
      email: 'test@example.com',
      is_active: true,
      preferences: { article_alerts: true },
    });
  });
});

import { vi } from 'vitest';
import { IDatabase } from '../../interfaces/Database';

export const createMockDatabase = () => {
  const mockDb = {
    select: vi.fn().mockReturnThis(),
    from: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    orderBy: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    values: vi.fn().mockReturnThis(),
    returning: vi.fn(),
    update: vi.fn().mockReturnThis(),
    set: vi.fn().mockReturnThis()
  };

  const mockDatabase: IDatabase = {
    db: mockDb as unknown as IDatabase['db']
  };

  return { mockDatabase, mockDb };
};

export const createMockUserRepository = () => ({
  getAllUsers: vi.fn(),
  getUserByTelegramId: vi.fn(),
  updateUserStep: vi.fn(),
  updateUserThreshold: vi.fn(),
  obtainUserInformation: vi.fn(),
  createUser: vi.fn()
});

export const createMockPriceHistoryRepository = () => ({
  getAllPriceHistory: vi.fn(),
  getPriceHistory: vi.fn(),
  createPriceHistory: vi.fn()
});

export const createMockSteamProvider = () => ({
  fetchSteam: vi.fn()
});

export const createMockPriceService = () => ({
  parsePrice: vi.fn(),
  calculateVariation: vi.fn(),
  shouldNotify: vi.fn()
});

export const createMockNotificationService = () => ({
  sendPriceAlert: vi.fn()
});

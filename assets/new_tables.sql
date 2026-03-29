-- 新增功能所需的数据库表

-- 1. 收藏表 - 支持帖子收藏功能
DROP TABLE IF EXISTS `favorites`;
CREATE TABLE `favorites` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `postId` int NOT NULL,
  `createdAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_favorite` (`userId`, `postId`),
  KEY `favoriteUserId_idx` (`userId`),
  KEY `favoritePostId_idx` (`postId`),
  CONSTRAINT `favoriteUserId` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `favoritePostId` FOREIGN KEY (`postId`) REFERENCES `posts` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 2. 消息表 - 支持私信功能
DROP TABLE IF EXISTS `messages`;
CREATE TABLE `messages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `senderId` int NOT NULL,
  `receiverId` int NOT NULL,
  `content` text NOT NULL,
  `isRead` tinyint(1) DEFAULT '0',
  `createdAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `messageSenderId_idx` (`senderId`),
  KEY `messageReceiverId_idx` (`receiverId`),
  CONSTRAINT `messageSenderId` FOREIGN KEY (`senderId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `messageReceiverId` FOREIGN KEY (`receiverId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 3. 通知表 - 支持通知系统
DROP TABLE IF EXISTS `notifications`;
CREATE TABLE `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `type` enum('like','comment','follow','message') NOT NULL,
  `fromUserId` int NOT NULL,
  `postId` int DEFAULT NULL,
  `isRead` tinyint(1) DEFAULT '0',
  `createdAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `notificationUserId_idx` (`userId`),
  KEY `notificationFromUserId_idx` (`fromUserId`),
  KEY `notificationPostId_idx` (`postId`),
  CONSTRAINT `notificationUserId` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `notificationFromUserId` FOREIGN KEY (`fromUserId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `notificationPostId` FOREIGN KEY (`postId`) REFERENCES `posts` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 4. 修改故事表 - 添加过期时间字段
ALTER TABLE `stories` ADD COLUMN `expiresAt` datetime DEFAULT NULL AFTER `createdAt`;

-- 更新现有故事的过期时间（24小时后过期）
UPDATE `stories` SET `expiresAt` = DATE_ADD(`createdAt`, INTERVAL 24 HOUR) WHERE `expiresAt` IS NULL;

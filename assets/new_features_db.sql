-- 新功能数据库表结构
-- 在现有数据库上执行这些SQL语句

USE `social`;

-- 1. 消息/私信表
DROP TABLE IF EXISTS `messages`;
CREATE TABLE `messages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `senderId` int NOT NULL,
  `receiverId` int NOT NULL,
  `content` text NOT NULL,
  `createdAt` datetime DEFAULT NULL,
  `isRead` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `senderId_idx` (`senderId`),
  KEY `receiverId_idx` (`receiverId`),
  CONSTRAINT `messageSenderId` FOREIGN KEY (`senderId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `messageReceiverId` FOREIGN KEY (`receiverId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 2. 通知表
DROP TABLE IF EXISTS `notifications`;
CREATE TABLE `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `senderId` int NOT NULL,
  `type` varchar(20) NOT NULL COMMENT 'like, comment, follow, message',
  `postId` int DEFAULT NULL,
  `content` varchar(200) DEFAULT NULL,
  `isRead` tinyint(1) DEFAULT '0',
  `createdAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `notificationUserId_idx` (`userId`),
  KEY `notificationSenderId_idx` (`senderId`),
  KEY `notificationPostId_idx` (`postId`),
  CONSTRAINT `notificationUserId` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `notificationSenderId` FOREIGN KEY (`senderId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `notificationPostId` FOREIGN KEY (`postId`) REFERENCES `posts` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 3. 收藏表
DROP TABLE IF EXISTS `saves`;
CREATE TABLE `saves` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `postId` int NOT NULL,
  `createdAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_post_unique` (`userId`, `postId`),
  KEY `saveUserId_idx` (`userId`),
  KEY `savePostId_idx` (`postId`),
  CONSTRAINT `saveUserId` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `savePostId` FOREIGN KEY (`postId`) REFERENCES `posts` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 4. 更新stories表，添加过期时间字段
ALTER TABLE `stories` ADD COLUMN `expiresAt` datetime DEFAULT NULL;

-- 创建存储过程：清理过期故事
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS `cleanup_expired_stories`()
BEGIN
  DELETE FROM stories WHERE expiresAt < NOW();
END //
DELIMITER ;

-- 添加示例数据
-- 收藏示例
INSERT INTO `saves` (`userId`, `postId`, `createdAt`) VALUES 
(1, 4, NOW()),
(1, 5, NOW()),
(2, 1, NOW()),
(2, 3, NOW()),
(3, 1, NOW()),
(3, 2, NOW());

-- 通知示例
INSERT INTO `notifications` (`userId`, `senderId`, `type`, `postId`, `content`, `isRead`, `createdAt`) VALUES
(1, 2, 'like', 1, NULL, 0, NOW()),
(1, 3, 'follow', NULL, NULL, 0, NOW()),
(2, 1, 'comment', 4, 'Great post!', 0, NOW()),
(2, 3, 'like', 4, NULL, 1, NOW()),
(3, 1, 'follow', NULL, NULL, 0, NOW()),
(3, 2, 'comment', 5, 'Nice photo!', 0, NOW());

-- 消息示例
INSERT INTO `messages` (`senderId`, `receiverId`, `content`, `createdAt`, `isRead`) VALUES
(1, 2, 'Hey, how are you?', NOW() - INTERVAL 2 HOUR, 1),
(2, 1, 'I\'m good, thanks! How about you?', NOW() - INTERVAL 1 HOUR, 1),
(1, 2, 'Doing great! Just posted a new photo.', NOW() - INTERVAL 30 MINUTE, 0),
(2, 3, 'Hello there!', NOW() - INTERVAL 1 DAY, 1),
(3, 2, 'Hi! Nice to meet you.', NOW() - INTERVAL 20 HOUR, 0);

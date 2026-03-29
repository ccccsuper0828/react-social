-- 新功能数据库表结构
-- 直接执行创建表

USE social;

-- 1. 消息/私信表
DROP TABLE IF EXISTS messages;
CREATE TABLE messages (
  id INT NOT NULL AUTO_INCREMENT,
  senderId INT NOT NULL,
  receiverId INT NOT NULL,
  content TEXT NOT NULL,
  createdAt DATETIME DEFAULT NULL,
  isRead TINYINT(1) DEFAULT 0,
  PRIMARY KEY (id),
  KEY senderId_idx (senderId),
  KEY receiverId_idx (receiverId),
  CONSTRAINT messageSenderId FOREIGN KEY (senderId) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT messageReceiverId FOREIGN KEY (receiverId) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 2. 通知表
DROP TABLE IF EXISTS notifications;
CREATE TABLE notifications (
  id INT NOT NULL AUTO_INCREMENT,
  userId INT NOT NULL,
  senderId INT NOT NULL,
  type VARCHAR(20) NOT NULL COMMENT 'like, comment, follow, message',
  postId INT DEFAULT NULL,
  content VARCHAR(200) DEFAULT NULL,
  isRead TINYINT(1) DEFAULT 0,
  createdAt DATETIME DEFAULT NULL,
  PRIMARY KEY (id),
  KEY notificationUserId_idx (userId),
  KEY notificationSenderId_idx (senderId),
  KEY notificationPostId_idx (postId),
  CONSTRAINT notificationUserId FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT notificationSenderId FOREIGN KEY (senderId) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT notificationPostId FOREIGN KEY (postId) REFERENCES posts (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 3. 收藏表
DROP TABLE IF EXISTS saves;
CREATE TABLE saves (
  id INT NOT NULL AUTO_INCREMENT,
  userId INT NOT NULL,
  postId INT NOT NULL,
  createdAt DATETIME DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY user_post_unique (userId, postId),
  KEY saveUserId_idx (userId),
  KEY savePostId_idx (postId),
  CONSTRAINT saveUserId FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT savePostId FOREIGN KEY (postId) REFERENCES posts (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 4. 更新stories表，添加过期时间字段（如果不存在）
SET @exist := (SELECT COUNT(*) FROM information_schema.columns 
               WHERE table_name = 'stories' AND column_name = 'expiresAt' AND table_schema = 'social');
SET @sql := IF(@exist = 0, 'ALTER TABLE stories ADD COLUMN expiresAt DATETIME DEFAULT NULL', 'SELECT "Column already exists"');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 添加示例数据
-- 收藏示例
INSERT INTO saves (userId, postId, createdAt) VALUES 
(1, 4, NOW()),
(1, 5, NOW()),
(2, 1, NOW()),
(2, 3, NOW()),
(3, 1, NOW()),
(3, 2, NOW());

-- 通知示例
INSERT INTO notifications (userId, senderId, type, postId, content, isRead, createdAt) VALUES
(1, 2, 'like', 1, NULL, 0, NOW()),
(1, 3, 'follow', NULL, NULL, 0, NOW()),
(2, 1, 'comment', 4, 'Great post!', 0, NOW()),
(2, 3, 'like', 4, NULL, 1, NOW()),
(3, 1, 'follow', NULL, NULL, 0, NOW()),
(3, 2, 'comment', 5, 'Nice photo!', 0, NOW());

-- 消息示例
INSERT INTO messages (senderId, receiverId, content, createdAt, isRead) VALUES
(1, 2, 'Hey, how are you?', NOW() - INTERVAL 2 HOUR, 1),
(2, 1, 'I am good, thanks! How about you?', NOW() - INTERVAL 1 HOUR, 1),
(1, 2, 'Doing great! Just posted a new photo.', NOW() - INTERVAL 30 MINUTE, 0),
(2, 3, 'Hello there!', NOW() - INTERVAL 1 DAY, 1),
(3, 2, 'Hi! Nice to meet you.', NOW() - INTERVAL 20 HOUR, 0);

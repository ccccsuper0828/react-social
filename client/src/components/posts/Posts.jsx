import Post from "../post/Post";
import "./posts.scss";
import { useEffect, useState, useCallback } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import RefreshIcon from "@mui/icons-material/Refresh";

const Posts = ({ userId }) => {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    refetch,
  } = useInfiniteQuery(
    ["posts", userId],
    ({ pageParam = 1 }) =>
      makeRequest
        .get(`/posts?userId=${userId}&page=${pageParam}&limit=5`)
        .then((res) => res.data),
    {
      getNextPageParam: (lastPage, pages) => {
        return lastPage.length === 5 ? pages.length + 1 : undefined;
      },
    }
  );

  // Infinite scroll handler
  const handleScroll = useCallback(() => {
    if (
      window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 100 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  // Pull to refresh for mobile
  const [touchStart, setTouchStart] = useState(0);
  const [pullDistance, setPullDistance] = useState(0);

  const onTouchStart = (e) => {
    if (window.scrollY === 0) {
      setTouchStart(e.touches[0].clientY);
    }
  };

  const onTouchMove = (e) => {
    if (touchStart > 0 && window.scrollY === 0) {
      const distance = e.touches[0].clientY - touchStart;
      if (distance > 0) {
        setPullDistance(Math.min(distance * 0.5, 80));
      }
    }
  };

  const onTouchEnd = async () => {
    if (pullDistance > 60) {
      setIsRefreshing(true);
      await refetch();
      setIsRefreshing(false);
    }
    setTouchStart(0);
    setPullDistance(0);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  const allPosts = data?.pages.flat() || [];

  // Remove duplicates
  const uniquePosts = allPosts.filter(
    (v, i, a) => a.findIndex((v2) => v2.id === v.id) === i
  );

  return (
    <div
      className="posts"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Pull to refresh indicator */}
      {(pullDistance > 0 || isRefreshing) && (
        <div
          className="pullIndicator"
          style={{ height: `${pullDistance}px`, opacity: pullDistance / 80 }}
        >
          {isRefreshing ? (
            <span>刷新中...</span>
          ) : (
            <RefreshIcon
              style={{
                transform: `rotate(${(pullDistance / 80) * 360}deg)`,
              }}
            />
          )}
        </div>
      )}

      {/* Desktop refresh button */}
      <div className="refreshBtn" onClick={handleRefresh}>
        <RefreshIcon /> 刷新
      </div>

      {error ? (
        <div className="error">加载失败，请重试</div>
      ) : isLoading ? (
        <div className="loading">加载中...</div>
      ) : uniquePosts.length === 0 ? (
        <div className="empty">暂无帖子</div>
      ) : (
        <>
          {uniquePosts.map((post) => (
            <Post post={post} key={post.id} />
          ))}
          {isFetchingNextPage && (
            <div className="loadingMore">加载更多...</div>
          )}
          {!hasNextPage && uniquePosts.length > 0 && (
            <div className="noMore">没有更多内容了</div>
          )}
        </>
      )}
    </div>
  );
};

export default Posts;

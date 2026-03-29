import { useState, useEffect, useRef } from "react";
import Post from "../post/Post";
import "./posts.scss";
import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { makeRequest } from "../../axios";

const Posts = ({ userId }) => {
  const [page, setPage] = useState(1);
  const [allPosts, setAllPosts] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const observerRef = useRef(null);
  const containerRef = useRef(null);

  const { isLoading, error, data, refetch, isFetching } = useQuery(
    ["posts", userId, page],
    () =>
      makeRequest
        .get(`/posts?userId=${userId}&page=${page}&limit=5`)
        .then((res) => res.data),
    {
      keepPreviousData: true,
    }
  );

  useEffect(() => {
    if (data?.posts) {
      if (page === 1) {
        setAllPosts(data.posts);
      } else {
        setAllPosts((prev) => {
          const newPosts = data.posts.filter(
            (newPost) => !prev.some((post) => post.id === newPost.id)
          );
          return [...prev, ...newPosts];
        });
      }
      setHasMore(data.hasMore);
    }
  }, [data, page]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isFetching) {
          setPage((prev) => prev + 1);
        }
      },
      { threshold: 0.1 }
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => {
      if (observerRef.current) {
        observer.unobserve(observerRef.current);
      }
    };
  }, [hasMore, isFetching]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setPage(1);
    setAllPosts([]);
    await refetch();
    setIsRefreshing(false);
  };

  const handleScroll = (e) => {
    const { scrollTop } = e.target;
    if (scrollTop < -100 && !isRefreshing) {
      handleRefresh();
    }
  };

  const filteredPosts = allPosts.filter(
    (v, i, a) => a.findIndex((v2) => v2.id === v.id) === i
  );

  return (
    <div className="posts" ref={containerRef} onScroll={handleScroll}>
      {isRefreshing && (
        <div className="refresh-indicator">刷新中...</div>
      )}
      
      {error ? (
        "加载失败，请重试"
      ) : isLoading && page === 1 ? (
        "加载中..."
      ) : (
        <>
          {filteredPosts.map((post) => (
            <Post post={post} key={post.id} />
          ))}
          
          {isFetching && page > 1 && (
            <div className="loading-more">加载更多...</div>
          )}
          
          {!hasMore && filteredPosts.length > 0 && (
            <div className="no-more">没有更多帖子了</div>
          )}
          
          {filteredPosts.length === 0 && !isLoading && (
            <div className="no-posts">暂无帖子</div>
          )}
          
          <div ref={observerRef} className="observer-target" />
        </>
      )}
    </div>
  );
};

export default Posts;

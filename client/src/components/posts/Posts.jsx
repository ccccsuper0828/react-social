import Post from "../post/Post";
import "./posts.scss";
import { useInfiniteQuery } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import { useRef, useCallback } from "react";

const Posts = ({ userId, type = "posts" }) => {
  const observerRef = useRef();

  const {
    data,
    error,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage,
    isLoading,
  } = useInfiniteQuery(
    ["posts", type, userId],
    ({ pageParam = 1 }) => {
      const url = type === "favorites"
        ? `/favorites?userId=${userId}&page=${pageParam}&limit=5`
        : `/posts?userId=${userId || ""}&page=${pageParam}&limit=5`;
      return makeRequest.get(url).then((res) => {
        const filteredData = res.data.filter(
          (v, i, a) => a.findIndex((v2) => v2.id === v.id) === i
        );
        return {
          posts: filteredData,
          nextPage: filteredData.length === 5 ? pageParam + 1 : null,
        };
      });
    },
    {
      getNextPageParam: (lastPage) => lastPage.nextPage,
      enabled: true,
    }
  );

  const lastPostRef = useCallback(
    (node) => {
      if (isLoading || isFetchingNextPage) return;
      if (observerRef.current) observerRef.current.disconnect();
      observerRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasNextPage) {
          fetchNextPage();
        }
      });
      if (node) observerRef.current.observe(node);
    },
    [isLoading, isFetchingNextPage, hasNextPage, fetchNextPage]
  );

  const allPosts = data?.pages.flatMap((page) => page.posts) || [];

  return (<div className="posts">
    {error
      ? "加载失败"
      : isLoading
      ? "加载中..."
      : allPosts.length === 0
      ? (type === "favorites" ? "暂无收藏" : "暂无帖子")
      : Array.isArray(allPosts) ? allPosts.map((post, index) => (<div key={post.id} ref={index === allPosts.length - 1 ? lastPostRef : null}>
          <Post post={post}/>
        </div>))
      : null}
    {isFetchingNextPage && (<div className="loading-more">加载中...</div>)}
  </div>);
};

export default Posts;

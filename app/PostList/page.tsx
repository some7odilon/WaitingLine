"use client";

import React, { useEffect, useState } from "react";
import Wrapper from "../components/wrapper";
import { createPost, deletePoste, getAllCompanyPost } from "../action";
import { useUser } from "@clerk/nextjs";
import { Post } from "../generated/prisma";
import Link from "next/link";
import { Trash } from "lucide-react";
import EmptyState from "../components/EmptyState";

const Page = () => {
  const [newPostName, setNewPostName] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress;

  const [poste, setPoste] = useState<Post[]>([]);
  const [countdown, setCountDown] = useState<number>(5);

  const fetchPosts = async () => {
    if (!email) return;
    try {
      const result = await getAllCompanyPost(email);
      if (result) {
        setPoste(result);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreerPost = async () => {
    if (!newPostName.trim() || !email) return; // ← correction ici
    setLoading(true);

    try {
      const post = await createPost(email, newPostName);
      console.log("Post créé :", post);
      setNewPostName("");
      fetchPosts(); // ← rafraîchit la liste après création
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    try {
      await deletePoste(postId);
      fetchPosts();
    } catch (error) {
      console.error(error);
    }
  };

  // 🔄 Auto-refresh toutes les 5 secondes
  useEffect(() => {
    if (poste.length === 0) return;

    const timer = setTimeout(() => {
      if (countdown === 0) {
        fetchPosts();
        setCountDown(5);
      } else {
        setCountDown((prev) => prev - 1);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, poste, email]);

  useEffect(() => {
    fetchPosts();
  }, [email]);

  return (
    <Wrapper>
      <h1 className="text-2xl font-bold mb-4">Liste des Postes</h1>

      <div className="flex flex-col md:flex-row">
        <div className="space-y-2 mr-4">
          <input
            type="text"
            placeholder="Nom du poste"
            className="input input-bordered input-sm w-full"
            value={newPostName}
            onChange={(e) => setNewPostName(e.target.value)}
          />
          <button
            className="btn btn-accent btn-sm"
            disabled={loading}
            onClick={handleCreerPost}
          >
            {loading ? "Création..." : "Créer le poste"}
          </button>
        </div>

        <ul className="mt-4 md:mt-0 w-full grid grid-cols-3 gap-4">
          {poste.length > 0 && (
            <div className="flex items-center mb-2">
              <span className="relative flex size-3 mr-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent/30 opacity-75"></span>
                <span className="relative inline-flex size-3 rounded-full bg-accent"></span>
              </span>
              <div>({countdown}s)</div>
            </div>
          )}

          {poste.length > 0 ? (
            poste.map((post) => (
              <li key={post.id} className="flex flex-col bg-base-200 p-5 rounded-lg">
                <div className="lowercase">{post.name}</div>
                <div className="flex items-center mt-2">
                  <Link href={`/Postes/${post.id}`} className="btn btn-sm btn-accent mr-5 rounded-lg">
                    Traiter des Tickets
                  </Link>
                  <button
                    className="btn-sm btn btn-accent btn-outline ml-2 rounded-lg"
                    onClick={() => handleDeletePost(post.id)}
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))
          ) : (
            <div className="flex justify-center items-center w-full col-span-3">
              <EmptyState message={"Aucun Post pour le moment"} IconComponents="UserRoundCog" />
            </div>
          )}
        </ul>
      </div>
    </Wrapper>
  );
};

export default Page;

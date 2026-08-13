"use client";
import React from "react";
import FileUpload from "@/components/upload/FileUpload";

type Props = { currentUrl?: string | null };

export default function AvatarUpload({ currentUrl = null }: Props) {
  const uploadUrl = `/api/publisher/profile/avatar`;
  const deleteUrl = `/api/publisher/profile/avatar`;
  return (
    <div className="max-w-xs">
      <FileUpload uploadUrl={uploadUrl} deleteUrl={deleteUrl} allowedTypes={["image/jpeg","image/png","image/webp"]} maxBytes={1*1024*1024} currentUrl={currentUrl} onUploaded={(res)=>{console.log('avatar uploaded',res)}} onDeleted={()=>{console.log('avatar deleted')}} />
    </div>
  );
}

"use client";
import React from "react";
import FileUpload from "@/components/upload/FileUpload";

type Props = { novelId: string; currentUrl?: string | null };

export default function CoverUpload({ novelId, currentUrl = null }: Props) {
  const uploadUrl = `/api/publisher/novels/${novelId}/cover`;
  const deleteUrl = `/api/publisher/novels/${novelId}/cover`;
  return (
    <div>
      <FileUpload uploadUrl={uploadUrl} deleteUrl={deleteUrl} allowedTypes={["image/jpeg","image/png","image/webp"]} maxBytes={2*1024*1024} currentUrl={currentUrl} onUploaded={(res)=>{console.log('uploaded',res)}} onDeleted={()=>{console.log('deleted')}} />
    </div>
  );
}

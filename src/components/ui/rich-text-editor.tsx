"use client";

import { useState, useRef, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { ImageUpload } from "@/components/ui/image-upload";
import DOMPurify from "dompurify";
import { markdownToHtml } from "@/lib/markdown";
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Quote,
  Code,
  Image as ImageIcon,
  Link,
  Eye,
  Edit3,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (content: string) => void;
  placeholder?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Viết nội dung blog của bạn...",
}: RichTextEditorProps) {
  const [showPreview, setShowPreview] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertAtCursor = (text: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newValue = value.substring(0, start) + text + value.substring(end);

    onChange(newValue);

    // Restore cursor position
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + text.length, start + text.length);
    }, 0);
  };

  const wrapSelection = (before: string, after: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    const wrappedText = before + selectedText + after;

    const newValue =
      value.substring(0, start) + wrappedText + value.substring(end);
    onChange(newValue);

    // Restore selection
    setTimeout(() => {
      textarea.focus();
      if (selectedText) {
        textarea.setSelectionRange(
          start + before.length,
          start + before.length + selectedText.length
        );
      } else {
        textarea.setSelectionRange(
          start + before.length,
          start + before.length
        );
      }
    }, 0);
  };

  const insertImage = (imageUrl: string, altText: string) => {
    const imageMarkdown = `![${altText || "Ảnh"}](${imageUrl})`;
    insertAtCursor(imageMarkdown);
    setShowImageModal(false);
  };

  const insertLink = () => {
    const url = prompt("Nhập URL:");
    const text = prompt("Nhập text hiển thị:") || url;
    if (url) {
      insertAtCursor(`[${text}](${url})`);
    }
  };

  // Sanitize HTML to prevent XSS attacks
  const sanitizedHtml = useMemo(() => {
    const html = markdownToHtml(value);
    if (typeof window !== "undefined") {
      return DOMPurify.sanitize(html, {
        ALLOWED_TAGS: [
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6",
          "p",
          "br",
          "strong",
          "em",
          "u",
          "a",
          "img",
          "ul",
          "ol",
          "li",
          "blockquote",
          "code",
          "pre",
        ],
        ALLOWED_ATTR: ["href", "src", "alt", "class", "target", "rel"],
      });
    }
    return html;
  }, [value]);

  const toolbarButtons = [
    { icon: Bold, action: () => wrapSelection("**", "**"), title: "Bold" },
    { icon: Italic, action: () => wrapSelection("*", "*"), title: "Italic" },
    { icon: Quote, action: () => insertAtCursor("> "), title: "Quote" },
    { icon: Code, action: () => wrapSelection("`", "`"), title: "Code" },
    { icon: List, action: () => insertAtCursor("- "), title: "Bullet List" },
    {
      icon: ListOrdered,
      action: () => insertAtCursor("1. "),
      title: "Numbered List",
    },
    { icon: Link, action: insertLink, title: "Link" },
    { icon: ImageIcon, action: () => setShowImageModal(true), title: "Image" },
  ];

  return (
    <div className="border rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-1 p-2 border-b bg-muted/30">
        <div className="flex items-center gap-1 mr-4">
          {toolbarButtons.map((button, index) => (
            <Button
              key={index}
              type="button"
              variant="ghost"
              size="sm"
              onClick={button.action}
              title={button.title}
              className="h-8 w-8 p-0"
            >
              <button.icon className="w-4 h-4" />
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-1 ml-auto">
          <Button
            type="button"
            variant={showPreview ? "default" : "ghost"}
            size="sm"
            onClick={() => setShowPreview(!showPreview)}
            className="flex items-center gap-2"
          >
            {showPreview ? (
              <Edit3 className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
            {showPreview ? "Chỉnh sửa" : "Xem trước"}
          </Button>
        </div>
      </div>

      {/* Content Area */}
      <div className="relative">
        {showPreview ? (
          <div
            className="p-4 min-h-[300px] prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
          />
        ) : (
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full h-80 p-4 resize-none border-0 outline-none bg-background"
            style={{ minHeight: "300px" }}
          />
        )}
      </div>

      {/* Image Upload Modal */}
      {showImageModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background p-6 rounded-lg max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Thêm hình ảnh</h3>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowImageModal(false)}
              >
                ✕
              </Button>
            </div>

            <ImageUpload
              onChange={(imageUrl, altText) =>
                insertImage(imageUrl, altText || "")
              }
              onRemove={() => {}}
              placeholder="Chọn hình ảnh để chèn vào nội dung blog"
            />
          </div>
        </div>
      )}

      {/* Help Text */}
      <div className="p-2 bg-muted/20 border-t text-xs text-muted-foreground">
        <div className="flex flex-wrap gap-4">
          <span>
            **bold** <em>italic</em>
          </span>
          <span>[link](url)</span>
          <span>![image](url)</span>
          <span>`code`</span>
          <span>&gt; quote</span>
          <span>- list</span>
        </div>
      </div>
    </div>
  );
}

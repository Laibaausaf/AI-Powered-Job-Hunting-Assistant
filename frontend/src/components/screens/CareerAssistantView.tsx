import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  Sparkles,
  Send,
  Paperclip,
  FileText,
  X,
  Loader2,
} from 'lucide-react';

import {
  Card,
} from '../ui/Card';

import {
  Button,
} from '../ui/Button';

import {
  api,
} from '../../services/api';

import {
  useApp,
} from '../../context/AppContext';


type ChatMsg = {
  role:
    | 'user'
    | 'assistant';

  content: string;
};


type AttachedDocument = {
  file_name: string;

  text: string;

  character_count: number;
};


const STARTERS = [
  'Analyze the attached resume and tell me its biggest strengths.',
  'What should I improve before applying for frontend roles?',
  'Give me 3 tips to stand out for entry-level frontend roles.',
  'How should I prepare for a technical interview?',
];


export const CareerAssistantView:
React.FC = () => {
  const {
    showToast,
  } = useApp();


  const [
    messages,
    setMessages,
  ] = useState<
    ChatMsg[]
  >([
    {
      role:
        'assistant',

      content:
        "Hi! I'm Clario, your AI career assistant. I can help with resumes, job searching, applications, interviews, and career decisions. You can also attach a PDF, DOCX, or TXT document for me to analyze.",
    },
  ]);


  const [
    input,
    setInput,
  ] = useState(
    ''
  );


  const [
    loading,
    setLoading,
  ] = useState(
    false
  );


  const [
    attachmentLoading,
    setAttachmentLoading,
  ] = useState(
    false
  );


  const [
    attachment,
    setAttachment,
  ] = useState<
    AttachedDocument
    | null
  >(
    null
  );


  const bottomRef =
    useRef<
      HTMLDivElement
    >(
      null
    );


  const fileInputRef =
    useRef<
      HTMLInputElement
    >(
      null
    );


  useEffect(
    () => {
      bottomRef.current
        ?.scrollIntoView({
          behavior:
            'smooth',
        });
    },
    [
      messages,
      loading,
    ]
  );


  // ---------------------------------------------------------------
  // ATTACH FILE
  // ---------------------------------------------------------------

  const attachFile =
    async (
      file: File
    ) => {
      setAttachmentLoading(
        true
      );

      try {
        const parsed =
          await api.parseAssistantAttachment(
            file
          ) as AttachedDocument;


        setAttachment(
          parsed
        );


        showToast(
          `${parsed.file_name} attached to Career Assistant.`
        );

      } catch (
        error: any
      ) {
        showToast(
          error.message
          || 'Could not attach file.',
          'alert'
        );

      } finally {
        setAttachmentLoading(
          false
        );

        if (
          fileInputRef.current
        ) {
          fileInputRef.current.value =
            '';
        }
      }
    };


  const removeAttachment =
    () => {
      setAttachment(
        null
      );

      showToast(
        'Attachment removed.',
        'info'
      );
    };


  // ---------------------------------------------------------------
  // SEND MESSAGE
  // ---------------------------------------------------------------

  const send =
    async (
      text?: string
    ) => {
      const content =
        (
          text
          ?? input
        ).trim();


      if (
        !content
        || loading
      ) {
        return;
      }


      const next:
        ChatMsg[] = [
          ...messages,

          {
            role:
              'user',

            content,
          },
        ];


      setMessages(
        next
      );


      setInput(
        ''
      );


      setLoading(
        true
      );


      try {
        const response =
          await api.chat(
            next,
            attachment
              ? {
                  file_name:
                    attachment.file_name,

                  text:
                    attachment.text,
                }
              : null
          ) as {
            reply: string;
          };


        setMessages([
          ...next,

          {
            role:
              'assistant',

            content:
              response.reply,
          },
        ]);

      } catch (
        error: any
      ) {
        showToast(
          error.message
          || 'Assistant is unavailable right now.',
          'alert'
        );

      } finally {
        setLoading(
          false
        );
      }
    };


  // ---------------------------------------------------------------
  // UI
  // ---------------------------------------------------------------

  return (
    <div className="space-y-6 pb-12">

      {/* HEADER */}

      <div>

        <h1
          className="
            text-2xl
            font-bold
            font-display
            flex
            items-center
            gap-2
          "
        >
          <Sparkles className="w-6 h-6 text-[#174C45]" />

          Career Assistant
        </h1>


        <p
          className="
            text-sm
            text-[#171A19]/60
            mt-1
          "
        >
          Chat with Clario about your resume, job search, applications, interviews, or career decisions.
        </p>


        <p
          className="
            text-xs
            text-[#171A19]/45
            mt-1
          "
        >
          Powered by Groq. Attach PDF, DOCX, or TXT files for document-specific advice.
        </p>

      </div>


      <Card
        className="
          p-0
          bg-white
          flex
          flex-col
          h-[68vh]
          overflow-hidden
        "
      >

        {/* CHAT */}

        <div
          className="
            flex-1
            overflow-y-auto
            p-6
            space-y-4
          "
        >

          {messages.map(
            (
              message,
              index
            ) => (
              <div
                key={index}
                className={
                  `flex ${
                    message.role
                    === 'user'
                      ? 'justify-end'
                      : 'justify-start'
                  }`
                }
              >

                <div
                  className={
                    `max-w-[85%] md:max-w-[75%] px-4 py-3 rounded-2xl text-sm whitespace-pre-wrap leading-relaxed ${
                      message.role
                      === 'user'
                        ? 'bg-[#174C45] text-white'
                        : 'bg-[#FAF9F5] border border-[#171A19]/10'
                    }`
                  }
                >
                  {message.content}
                </div>

              </div>
            )
          )}


          {loading && (
            <div className="flex justify-start">

              <div
                className="
                  px-4
                  py-3
                  rounded-2xl
                  text-sm
                  bg-[#FAF9F5]
                  border
                  border-[#171A19]/10
                  text-[#171A19]/50
                  flex
                  items-center
                  gap-2
                "
              >
                <Loader2 className="w-4 h-4 animate-spin" />

                Clario is thinking…
              </div>

            </div>
          )}


          <div
            ref={
              bottomRef
            }
          />

        </div>


        {/* STARTER QUESTIONS */}

        {messages.length === 1 && (
          <div
            className="
              px-6
              pb-3
              flex
              flex-wrap
              gap-2
            "
          >

            {STARTERS.map(
              (
                starter
              ) => (
                <button
                  key={
                    starter
                  }
                  type="button"
                  onClick={() =>
                    void send(
                      starter
                    )
                  }
                  className="
                    text-xs
                    px-3
                    py-1.5
                    rounded-full
                    border
                    border-[#171A19]/10
                    bg-[#FAF9F5]
                    hover:bg-[#171A19]/5
                    text-left
                  "
                >
                  {starter}
                </button>
              )
            )}

          </div>
        )}


        {/* ATTACHMENT PREVIEW */}

        {attachment && (
          <div
            className="
              mx-4
              mb-3
              p-3
              rounded-xl
              border
              border-[#B9DED1]
              bg-[#B9DED1]/15
              flex
              items-center
              justify-between
              gap-3
            "
          >

            <div
              className="
                flex
                items-center
                gap-3
                min-w-0
              "
            >

              <div
                className="
                  w-9
                  h-9
                  rounded-lg
                  bg-white
                  grid
                  place-items-center
                  shrink-0
                "
              >
                <FileText className="w-4 h-4 text-[#174C45]" />
              </div>


              <div className="min-w-0">

                <div
                  className="
                    text-sm
                    font-semibold
                    truncate
                  "
                >
                  {attachment.file_name}
                </div>


                <div
                  className="
                    text-[11px]
                    text-[#171A19]/50
                  "
                >
                  {attachment.character_count.toLocaleString()} characters available to Clario
                </div>

              </div>

            </div>


            <button
              type="button"
              onClick={
                removeAttachment
              }
              className="
                p-2
                rounded-lg
                hover:bg-white
                shrink-0
              "
              title="Remove attachment"
            >
              <X className="w-4 h-4" />
            </button>

          </div>
        )}


        {/* INPUT */}

        <div
          className="
            p-4
            border-t
            border-[#171A19]/10
          "
        >

          <div
            className="
              flex
              gap-2
              items-center
            "
          >

            {/* HIDDEN FILE INPUT */}

            <input
              ref={
                fileInputRef
              }
              type="file"
              accept=".pdf,.docx,.txt"
              className="hidden"
              onChange={
                (
                  event
                ) => {
                  const file =
                    event.target
                      .files?.[0];

                  if (
                    file
                  ) {
                    void attachFile(
                      file
                    );
                  }
                }
              }
            />


            {/* ATTACH BUTTON */}

            <button
              type="button"
              onClick={() =>
                fileInputRef.current
                  ?.click()
              }
              disabled={
                attachmentLoading
                || loading
              }
              className="
                w-11
                h-11
                rounded-xl
                border
                border-[#171A19]/10
                bg-[#FAF9F5]
                flex
                items-center
                justify-center
                hover:bg-[#171A19]/5
                disabled:opacity-50
                shrink-0
              "
              title="Attach PDF, DOCX, or TXT"
            >
              {attachmentLoading
                ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                )
                : (
                  <Paperclip className="w-4 h-4" />
                )
              }
            </button>


            {/* TEXT INPUT */}

            <input
              value={
                input
              }
              onChange={
                (
                  event
                ) =>
                  setInput(
                    event.target.value
                  )
              }
              onKeyDown={
                (
                  event
                ) => {
                  if (
                    event.key
                    === 'Enter'
                  ) {
                    void send();
                  }
                }
              }
              placeholder={
                attachment
                  ? `Ask Clario about ${attachment.file_name}…`
                  : 'Ask about your resume, jobs, interviews, salary…'
              }
              className="
                flex-1
                px-4
                py-2.5
                rounded-xl
                bg-[#FAF9F5]
                border
                border-[#171A19]/10
                focus:outline-none
                focus:ring-2
                focus:ring-[#174C45]/20
                text-sm
              "
            />


            {/* SEND */}

            <Button
              onClick={() =>
                void send()
              }
              isLoading={
                loading
              }
              disabled={
                !input.trim()
              }
              icon={
                <Send className="w-4 h-4" />
              }
            >
              Send
            </Button>

          </div>


          <div
            className="
              mt-2
              text-[10px]
              text-[#171A19]/40
            "
          >
            Attachments are used for this chat session only and do not replace your Profile resume.
          </div>

        </div>

      </Card>

    </div>
  );
};
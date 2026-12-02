import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  RiArrowRightUpLine,
  RiCheckLine,
  RiCloseLine,
  RiFileCopyLine,
  RiLightbulbLine,
  RiRefreshLine,
  RiSendPlaneFill,
  RiSparkling2Line,
} from '@remixicon/react'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import {
  generateAssistantReply,
  getSuggestedPromptsForContext,
  type AiMessage,
} from '@/features/ai-assistant/ai-assistant-data'
import { FAST_TRANSITION } from '@/lib/motion'
import { cn } from 'cn'
import {
  getPageTitleFromPathname,
  getRoleFromPathname,
} from '@/routes/navigation'
import { ROUTES } from '@/routes/paths'

interface AiAssistantSidebarProps {
  open: boolean
  isDesktop: boolean
  onOpenChange: (open: boolean) => void
}

const THINKING_DELAY_MS = 420

export function AiAssistantSidebar({
  open,
  isDesktop,
  onOpenChange,
}: AiAssistantSidebarProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const activeRole = getRoleFromPathname(pathname)
  const pageTitle = getPageTitleFromPathname(pathname)

  const [messages, setMessages] = useState<AiMessage[]>([])
  const [promptInput, setPromptInput] = useState('')
  const [isThinking, setIsThinking] = useState(false)
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null)

  const replyTimerRef = useRef<number | null>(null)
  const bottomAnchorRef = useRef<HTMLDivElement | null>(null)

  const suggestedPrompts = useMemo(
    () => getSuggestedPromptsForContext(activeRole, pageTitle),
    [activeRole, pageTitle],
  )

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    bottomAnchorRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isThinking])

  const sendPrompt = (rawText: string) => {
    const trimmed = rawText.trim()
    if (!trimmed || isThinking) return

    const nowLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })
    const userMessage: AiMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      createdAt: nowLabel,
    }

    setMessages((prev) => [...prev, userMessage])
    setPromptInput('')
    setIsThinking(true)

    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current)
    }

    replyTimerRef.current = window.setTimeout(() => {
      const replyPayload = generateAssistantReply(trimmed, activeRole, pageTitle)
      const assistantMessage: AiMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        createdAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        ...replyPayload,
      }
      setMessages((prev) => [...prev, assistantMessage])
      setIsThinking(false)
      replyTimerRef.current = null
    }, THINKING_DELAY_MS)
  }

  const handleResetChat = () => {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current)
      replyTimerRef.current = null
    }
    setIsThinking(false)
    setMessages([])
    setPromptInput('')
  }

  const handleCopyMessage = async (message: AiMessage) => {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopiedMsgId(message.id)
      toast.success('AI response copied to clipboard.')
      setTimeout(
        () => setCopiedMsgId((cur) => (cur === message.id ? null : cur)),
        2000,
      )
    } catch {
      toast.error('Clipboard copy failed.')
    }
  }

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    sendPrompt(promptInput)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      sendPrompt(promptInput)
    }
  }

  const handleNavigateAction = (route: string) => {
    navigate(route)
    if (!isDesktop) {
      onOpenChange(false)
    }
  }

  const panelContent = (
    <div className="flex size-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex flex-col gap-2 p-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <RiSparkling2Line className="size-5 shrink-0 text-sidebar-primary" />
            <span className="truncate text-base font-semibold">
              Skill-Track AI
            </span>
          </div>

          <div className="flex items-center gap-0.5">
            <ActionTooltip label="New conversation" side="bottom">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                disabled={messages.length === 0 && !isThinking}
                onClick={handleResetChat}
                aria-label="New AI conversation"
              >
                <RiRefreshLine className="size-4" />
              </Button>
            </ActionTooltip>
            {activeRole === 'student' ? (
              <ActionTooltip label="Open full Helper AI page" side="bottom">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  onClick={() => handleNavigateAction(ROUTES.student.helperAi)}
                  aria-label="Open full Helper AI page"
                >
                  <RiArrowRightUpLine className="size-4" />
                </Button>
              </ActionTooltip>
            ) : null}
            {!isDesktop ? (
              <ActionTooltip label="Close AI sidebar" side="bottom">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close AI sidebar"
                >
                  <RiCloseLine className="size-4" />
                </Button>
              </ActionTooltip>
            ) : null}
          </div>
        </div>

        <div className="px-0.5 text-xs font-medium text-sidebar-foreground/70">
          AI can see {pageTitle}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-2">
        {messages.length === 0 && !isThinking ? (
          <div className="flex flex-col gap-3">
            <div className="rounded-lg border border-sidebar-border bg-background p-3 text-card-foreground">
              <p className="text-sm font-medium">Ask anything</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Get help with missing skills, next course picks, or workflows
                on this page.
              </p>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex h-8 items-center px-2 text-xs font-medium text-sidebar-foreground/70">
                Suggested prompts
              </div>
              <div className="flex flex-col gap-1">
                {suggestedPrompts.map((item) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.99 }}
                    transition={FAST_TRANSITION}
                    onClick={() => sendPrompt(item.prompt)}
                    className="flex w-full items-center gap-2 rounded-md p-2 text-left text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  >
                    <RiLightbulbLine className="size-4 shrink-0 text-sidebar-foreground/70" />
                    <span className="line-clamp-2 text-xs font-medium leading-snug">
                      {item.label}
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <AnimatePresence initial={false}>
              {messages.map((message) =>
                message.role === 'user' ? (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={FAST_TRANSITION}
                    className="flex justify-end"
                  >
                    <div className="max-w-[85%] rounded-lg bg-sidebar-primary px-3 py-2 text-xs leading-relaxed text-sidebar-primary-foreground">
                      {message.content}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={FAST_TRANSITION}
                    className="flex flex-col gap-2 rounded-lg border border-sidebar-border bg-background p-3 text-xs text-card-foreground"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-medium">
                        <RiSparkling2Line className="size-3.5 text-primary" />
                        <span>Skill-Track AI</span>
                      </div>
                      <ActionTooltip label="Copy AI response">
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          onClick={() => handleCopyMessage(message)}
                        >
                          {copiedMsgId === message.id ? (
                            <RiCheckLine />
                          ) : (
                            <RiFileCopyLine />
                          )}
                          {copiedMsgId === message.id ? 'Copied' : 'Copy'}
                        </Button>
                      </ActionTooltip>
                    </div>

                    <p className="whitespace-pre-line leading-relaxed">
                      {message.content}
                    </p>

                    {message.highlights && message.highlights.length > 0 ? (
                      <p className="text-[11px] font-medium text-muted-foreground">
                        Topics: {message.highlights.join(', ')}
                      </p>
                    ) : null}

                    {message.actions && message.actions.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {message.actions.map((action) => (
                          <Button
                            key={action.route + action.label}
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => handleNavigateAction(action.route)}
                          >
                            {action.label}
                            <RiArrowRightUpLine />
                          </Button>
                        ))}
                      </div>
                    ) : null}
                  </motion.div>
                ),
              )}
            </AnimatePresence>

            {isThinking ? (
              <motion.div
                role="status"
                aria-label="AI Assistant is thinking"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={FAST_TRANSITION}
                className="flex flex-col gap-2 rounded-lg border border-sidebar-border bg-background p-3"
              >
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <RiSparkling2Line className="size-3.5 animate-pulse text-primary" />
                  <span>Thinking...</span>
                </div>
                <Skeleton className="h-3 w-5/6" />
                <Skeleton className="h-3 w-4/6" />
              </motion.div>
            ) : null}
            <div ref={bottomAnchorRef} />
          </div>
        )}
      </div>

      <form onSubmit={handleFormSubmit} className="flex flex-col gap-2 p-2">
        <div className="flex flex-col gap-2 rounded-lg border border-sidebar-border bg-background p-2 text-card-foreground focus-within:ring-2 focus-within:ring-sidebar-ring">
          <Textarea
            value={promptInput}
            onChange={(event) => setPromptInput(event.target.value)}
            onKeyDown={handleKeyDown}
            rows={2}
            placeholder={`Ask about ${pageTitle.toLowerCase()}...`}
            aria-label="Ask Skill-Track AI"
            className="min-h-12 resize-none border-0 bg-transparent p-1 text-xs shadow-none focus-visible:ring-0"
          />
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-[11px] text-muted-foreground">
              Enter to send
            </span>
            <ActionTooltip label="Send message (Enter)">
              <Button
                type="submit"
                size="icon-xs"
                disabled={!promptInput.trim() || isThinking}
                aria-label="Send message to AI assistant"
              >
                <RiSendPlaneFill />
              </Button>
            </ActionTooltip>
          </div>
        </div>
      </form>
    </div>
  )

  if (isDesktop) {
    return (
      <aside
        aria-label="AI Assistant sidebar"
        aria-hidden={!open}
        data-state={open ? 'expanded' : 'collapsed'}
        className="hidden shrink-0 text-sidebar-foreground lg:block"
      >
        <div
          className={cn(
            'relative h-svh bg-transparent transition-[width] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]',
            open ? 'w-(--sidebar-width)' : 'w-0',
          )}
        />
        <div
          inert={!open}
          className={cn(
            'fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) p-2 transition-[right] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] lg:flex',
            open
              ? 'right-0'
              : 'pointer-events-none right-[calc(var(--sidebar-width)*-1)]',
          )}
        >
          {panelContent}
        </div>
      </aside>
    )
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-(--sidebar-width)! max-w-none bg-sidebar p-2 text-sidebar-foreground"
      >
        <SheetHeader className="sr-only">
          <SheetTitle>Skill-Track AI Assistant</SheetTitle>
          <SheetDescription>
            Ask context-aware questions about courses, roles, skills, and
            workflows.
          </SheetDescription>
        </SheetHeader>
        {panelContent}
      </SheetContent>
    </Sheet>
  )
}

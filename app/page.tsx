'use client'

import { useState, useRef, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { FiSend, FiUser, FiCpu } from 'react-icons/fi'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'

// TypeScript interfaces based on actual test response
interface LearningAssistantResult {
  answer: string
  sources_found: boolean
  related_topics?: string[]
  examples?: string[]
}

interface AgentResponse {
  status: 'success' | 'error'
  result: LearningAssistantResult
  message?: string
  metadata?: {
    agent_name?: string
    timestamp?: string
  }
}

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  relatedTopics?: string[]
  examples?: string[]
  timestamp: Date
}

const AGENT_ID = '6986f143f5a1ea08fb05f686'

const TOPIC_SUGGESTIONS = [
  'Machine Learning Basics',
  'Python Programming',
  'Neural Networks',
  'Data Structures',
  'Deep Learning',
  'Algorithms',
]

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (messageText?: string) => {
    const text = messageText || input.trim()
    if (!text || loading) return

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      // Call AI agent
      const result = await callAIAgent(text, AGENT_ID)

      if (result.success && result.response.status === 'success') {
        const agentResult = result.response.result as LearningAssistantResult

        // Add assistant message
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: agentResult.answer || 'I apologize, but I could not generate a response.',
          relatedTopics: agentResult.related_topics,
          examples: agentResult.examples,
          timestamp: new Date(),
        }

        setMessages((prev) => [...prev, assistantMessage])
      } else {
        // Error handling
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: result.response.message || 'I apologize, but I encountered an error. Please try again.',
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, errorMessage])
      }
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'I apologize, but something went wrong. Please try again.',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleTopicClick = (topic: string) => {
    setInput(topic)
    inputRef.current?.focus()
  }

  const charCount = input.length
  const isNearLimit = charCount > 400
  const isAtLimit = charCount >= 500

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-lg">
              <FiCpu className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">AI Learning Assistant</h1>
              <p className="text-sm text-gray-600">Your educational AI tutor for AI, ML, and programming</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-hidden flex flex-col max-w-4xl w-full mx-auto px-4 py-6">
        <div className="flex-1 overflow-y-auto space-y-4 pb-4">
          {messages.length === 0 ? (
            // Welcome State
            <div className="flex flex-col items-center justify-center h-full space-y-6 py-12">
              <div className="text-center space-y-3">
                <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-4 rounded-2xl w-16 h-16 mx-auto flex items-center justify-center">
                  <FiCpu className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900">Welcome to AI Learning Assistant</h2>
                <p className="text-lg text-gray-600 max-w-2xl">
                  I'm your educational AI tutor, here to help you learn about artificial intelligence, machine learning,
                  and programming concepts with step-by-step explanations and practical examples.
                </p>
              </div>

              {/* Topic Suggestions */}
              <div className="w-full max-w-2xl">
                <p className="text-sm font-medium text-gray-700 mb-3 text-center">Try asking about:</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {TOPIC_SUGGESTIONS.map((topic) => (
                    <button
                      key={topic}
                      onClick={() => handleTopicClick(topic)}
                      className="px-4 py-2 bg-white border border-gray-300 rounded-full text-sm font-medium text-gray-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all shadow-sm hover:shadow"
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            // Messages
            <>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.role === 'assistant' && (
                    <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <FiCpu className="w-5 h-5 text-white" />
                    </div>
                  )}

                  <div
                    className={`flex-1 max-w-3xl ${message.role === 'user' ? 'text-right' : 'text-left'}`}
                  >
                    <div
                      className={`inline-block ${
                        message.role === 'user'
                          ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl rounded-tr-sm'
                          : 'bg-white border border-gray-200 rounded-2xl rounded-tl-sm shadow-sm'
                      } px-4 py-3`}
                    >
                      {message.role === 'user' ? (
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      ) : (
                        <div className="prose prose-sm max-w-none">
                          <ReactMarkdown
                            components={{
                              code({ node, inline, className, children, ...props }) {
                                const match = /language-(\w+)/.exec(className || '')
                                return !inline && match ? (
                                  <SyntaxHighlighter
                                    style={vscDarkPlus}
                                    language={match[1]}
                                    PreTag="div"
                                    {...props}
                                  >
                                    {String(children).replace(/\n$/, '')}
                                  </SyntaxHighlighter>
                                ) : (
                                  <code className="bg-gray-100 text-pink-600 px-1.5 py-0.5 rounded text-sm" {...props}>
                                    {children}
                                  </code>
                                )
                              },
                              p({ children }) {
                                return <p className="text-gray-800 leading-relaxed mb-2">{children}</p>
                              },
                              ul({ children }) {
                                return <ul className="list-disc list-inside space-y-1 mb-2">{children}</ul>
                              },
                              ol({ children }) {
                                return <ol className="list-decimal list-inside space-y-1 mb-2">{children}</ol>
                              },
                              li({ children }) {
                                return <li className="text-gray-800">{children}</li>
                              },
                              strong({ children }) {
                                return <strong className="font-semibold text-gray-900">{children}</strong>
                              },
                            }}
                          >
                            {message.content}
                          </ReactMarkdown>
                        </div>
                      )}
                    </div>

                    {/* Related Topics */}
                    {message.role === 'assistant' && message.relatedTopics && message.relatedTopics.length > 0 && (
                      <div className="mt-3 ml-2">
                        <p className="text-xs font-medium text-gray-600 mb-1.5">Related Topics:</p>
                        <div className="flex flex-wrap gap-1.5">
                          {message.relatedTopics.map((topic, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full border border-blue-200"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Examples */}
                    {message.role === 'assistant' && message.examples && message.examples.length > 0 && (
                      <div className="mt-3 ml-2">
                        <p className="text-xs font-medium text-gray-600 mb-1.5">Examples:</p>
                        <div className="space-y-1.5">
                          {message.examples.map((example, idx) => (
                            <div key={idx} className="text-xs text-gray-700 bg-purple-50 border border-purple-200 rounded-lg px-3 py-2">
                              {example}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {message.role === 'user' && (
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                      <FiUser className="w-5 h-5 text-white" />
                    </div>
                  )}
                </div>
              ))}

              {/* Loading Indicator */}
              {loading && (
                <div className="flex gap-3 justify-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <FiCpu className="w-5 h-5 text-white" />
                  </div>
                  <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm shadow-sm px-4 py-3">
                    <div className="flex gap-1.5">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input Bar */}
        <div className="bg-white border border-gray-300 rounded-2xl shadow-lg p-4">
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything about AI, ML, or programming..."
                disabled={loading}
                maxLength={500}
                className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-base resize-none"
              />
              {isNearLimit && (
                <p className={`text-xs mt-1 ${isAtLimit ? 'text-red-600' : 'text-amber-600'}`}>
                  {charCount}/500 characters
                </p>
              )}
            </div>
            <Button
              onClick={() => handleSendMessage()}
              disabled={!input.trim() || loading || isAtLimit}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-xl px-6 py-2 h-auto"
            >
              <FiSend className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}

import { serve } from "https://deno.land/std@0.177.0/http/server.ts"

interface Task {
    id: string
    name: string
}

const tasks: Task[] = []



async function getAllTasks(): Promise<Response> {
    return new Response(JSON.stringify(tasks))
}

async function getTask(id: string): Promise<Response> {
    const task = tasks.find((t) => t.id === id)
    if (task) {
        return new Response(JSON.stringify(task))
    } else {
        return new Response('Task not found', { status: 404 })
    }
}




Deno.serve(async (req) => {
    const url = new URL(req.url)
    const method = req.method
    // Extract the last part of the path as the command
    const command = url.pathname.split('/').pop()
    // Assuming the last part of the path is the task ID
    const id = command
    try {
        switch (method) {
            case 'GET':
                if (id) {
                    return getTask(id)
                } else {
                    return getAllTasks()
                }
            default:
                return new Response('Method Not Allowed', { status: 405 })
        }
    } catch (error) {
        return new Response(`Internal Server Error: ${error}`, { status: 500 })
    }
})
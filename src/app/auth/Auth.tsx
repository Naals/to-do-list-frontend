'use client'

import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { SubmitHandler, useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { Heading } from '@/components/ui/Heading'
import { Button } from '@/components/ui/buttons/Button'
import { Field } from '@/components/ui/fields/Field'

import { IAuthForm } from '@/types/auth.types'
import { DASHBOARD_PAGES } from '@/config/pages-url.config'
import { authService } from '@/services/auth.service'

export function Auth() {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm<IAuthForm>({
        mode: 'onChange'
    })

    const [isLoginForm, setIsLoginForm] = useState(false)
    const { push } = useRouter()

    const { mutate } = useMutation({
        mutationKey: ['auth'],
        mutationFn: (data: IAuthForm) =>
            authService.main(isLoginForm ? 'login' : 'register', data),
        onSuccess() {
            toast.success('Successfully login!')
            reset()
            push(DASHBOARD_PAGES.HOME)
        },
		onError(error: any) {
			const message =
				error?.response?.data?.message || 'Login failed. Please check your credentials.'
			toast.error(message)
    	}
    })

    const onSubmit: SubmitHandler<IAuthForm> = data => {
        mutate(data)
    }

    return (
        <div className='flex min-h-screen'>
            <form
                className='w-1/4 m-auto shadow bg-sidebar rounded-xl p-layout'
                onSubmit={handleSubmit(onSubmit)}
            >
                <Heading title='Auth' />

                <Field
                    id='email'
                    label='Email:'
                    placeholder='Enter email:'
                    type='email'
                    extra='mb-2'
                    state={errors.email ? 'error' : undefined}
                    {...register('email', {
                        required: 'Email is required!',
                        pattern: {
                            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                            message: 'Invalid email format!'
                        }
                    })}
                />
                {errors.email && (
                    <p className='text-red-500 text-xs mt-1'>{errors.email.message}</p>
                )}

                <Field
                    id='password'
                    label='Password:'
                    placeholder='Enter password:'
                    type='password'
                    extra='mb-2'
                    state={errors.password ? 'error' : undefined}
                    {...register('password', {
                        required: 'Password is required!',
                        minLength: {
                            value: 6,
                            message: 'Password must be at least 6 characters!'
                        },
                        maxLength: {
                            value: 20,
                            message: 'Password must be less than 20 characters!'
                        }
                    })}
                />
                {errors.password && (
                    <p className='text-red-500 text-xs mt-1'>{errors.password.message}</p>
                )}

                <div className='flex items-center gap-5 justify-center mt-4'>
                    <Button type='submit' onClick={() => setIsLoginForm(true)}>
                        Login
                    </Button>
                    <Button type='submit' onClick={() => setIsLoginForm(false)}>
                        Register
                    </Button>
                </div>
            </form>
        </div>
    )
}

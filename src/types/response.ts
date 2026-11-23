export type RegisterResponse = {
  success: boolean
  data: {
    user: {
      id: string
      firstName: string
      lastName: string | null
      email: string | null
      imgUrl: string | null
      emailVerifiedAt: string | null
      createdAt: string
      updatedAt: string
    }
    accessToken: string
  }
  timestamp: string
}

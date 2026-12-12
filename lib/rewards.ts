import { REWARD_DEFINITIONS, type RewardView } from '@/lib/app/data'
import { dayKey } from '@/lib/format-date'
import { countReferrals, countRoundsSince, listRewardClaims, listRoundDaysSince } from '@/lib/wallet'

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * Progresso calculado a partir das rodadas e indicações reais da conta.
 * Nada aqui é fixo: tudo vem do banco.
 */
export async function getRewards(userId: string, referralCode: string | null): Promise<RewardView[]> {
  const now = new Date()
  const today = dayKey(now)
  const weekAgo = new Date(now.getTime() - 7 * DAY_MS)
  const threeDaysAgo = new Date(now.getTime() - 3 * DAY_MS)

  const [claims, weekRounds, streakDays, invites] = await Promise.all([
    listRewardClaims(userId),
    countRoundsSince(userId, weekAgo),
    listRoundDaysSince(userId, threeDaysAgo),
    referralCode ? countReferrals(referralCode) : Promise.resolve(0),
  ])

  const claimedKeys = new Set(claims.map((claim) => claim.rewardId))
  const streak = new Set(streakDays.map((day) => dayKey(day))).size

  return REWARD_DEFINITIONS.map((definition) => {
    let progress = 0
    let claimKey: string = definition.id
    let claimed = false

    if (definition.id === 'daily') {
      claimKey = `daily-${today}`
      claimed = claimedKeys.has(claimKey)
      progress = claimed ? 0 : 1
    } else if (definition.id === 'streak') {
      claimed = claimedKeys.has('streak')
      progress = Math.min(definition.goal, streak)
    } else if (definition.id === 'rounds') {
      claimed = claimedKeys.has('rounds')
      progress = Math.min(definition.goal, weekRounds)
    } else {
      claimed = claimedKeys.has('invite')
      progress = Math.min(definition.goal, invites)
    }

    return {
      id: definition.id,
      title: definition.title,
      description: definition.description,
      amount: definition.amount,
      progress,
      goal: definition.goal,
      claimed,
      claimable: !claimed && progress >= definition.goal,
      claimKey,
    }
  })
}

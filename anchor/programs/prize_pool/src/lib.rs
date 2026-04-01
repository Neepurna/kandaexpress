use anchor_lang::prelude::*;

declare_id!("REPLACE_AFTER_DEPLOY");

#[program]
pub mod prize_pool {
    use super::*;

    /// Admin creates a PDA prize pool for a given case_id.
    /// Seeds: [b"prize_pool", case_id.as_bytes()]
    pub fn initialize_pool(ctx: Context<InitializePool>, case_id: String) -> Result<()> {
        require!(case_id.len() <= 64, PrizePoolError::CaseIdTooLong);
        let pool = &mut ctx.accounts.prize_pool;
        pool.case_id = case_id;
        pool.admin = ctx.accounts.admin.key();
        pool.winner = None;
        pool.is_solved = false;
        pool.total_lamports = 0;
        pool.bump = ctx.bumps.prize_pool;
        Ok(())
    }

    /// Anyone can donate SOL to the prize pool.
    pub fn donate(ctx: Context<Donate>, amount: u64) -> Result<()> {
        require!(amount > 0, PrizePoolError::ZeroDonation);
        require!(!ctx.accounts.prize_pool.is_solved, PrizePoolError::AlreadySolved);

        let ix = anchor_lang::solana_program::system_instruction::transfer(
            &ctx.accounts.donor.key(),
            &ctx.accounts.prize_pool.key(),
            amount,
        );
        anchor_lang::solana_program::program::invoke(
            &ix,
            &[
                ctx.accounts.donor.to_account_info(),
                ctx.accounts.prize_pool.to_account_info(),
                ctx.accounts.system_program.to_account_info(),
            ],
        )?;

        let pool = &mut ctx.accounts.prize_pool;
        pool.total_lamports = pool
            .total_lamports
            .checked_add(amount)
            .ok_or(PrizePoolError::Overflow)?;

        Ok(())
    }

    /// Admin declares the winner after AI verdict qualifies.
    /// Called by the backend server (signed with admin keypair).
    pub fn declare_winner(ctx: Context<DeclareWinner>, winner: Pubkey) -> Result<()> {
        let pool = &mut ctx.accounts.prize_pool;
        require!(!pool.is_solved, PrizePoolError::AlreadySolved);
        pool.winner = Some(winner);
        pool.is_solved = true;
        Ok(())
    }

    /// Winner claims all lamports from the pool (minus rent-exempt minimum).
    pub fn claim_prize(ctx: Context<ClaimPrize>) -> Result<()> {
        let pool = &ctx.accounts.prize_pool;
        require!(pool.is_solved, PrizePoolError::NotSolved);
        require!(
            pool.winner == Some(ctx.accounts.winner.key()),
            PrizePoolError::NotWinner
        );

        let rent = Rent::get()?.minimum_balance(
            ctx.accounts.prize_pool.to_account_info().data_len(),
        );
        let balance = ctx.accounts.prize_pool.to_account_info().lamports();
        let claimable = balance.saturating_sub(rent);
        require!(claimable > 0, PrizePoolError::EmptyPool);

        **ctx
            .accounts
            .prize_pool
            .to_account_info()
            .try_borrow_mut_lamports()? -= claimable;
        **ctx
            .accounts
            .winner
            .try_borrow_mut_lamports()? += claimable;

        Ok(())
    }
}

// ─── Account structs ───────────────────────────────────────────────────────────

#[account]
pub struct PrizePool {
    /// Unique case identifier (max 64 chars)
    pub case_id: String,        // 4 + 64 = 68 bytes
    /// Platform admin who controls declare_winner
    pub admin: Pubkey,          // 32 bytes
    /// Set when case is solved; None otherwise
    pub winner: Option<Pubkey>, // 1 + 32 = 33 bytes
    /// True once declare_winner has been called
    pub is_solved: bool,        // 1 byte
    /// Running total of donated lamports (informational)
    pub total_lamports: u64,    // 8 bytes
    /// PDA bump seed
    pub bump: u8,               // 1 byte
}

impl PrizePool {
    // 8 discriminator + 68 case_id + 32 admin + 33 winner + 1 is_solved + 8 total + 1 bump
    pub const LEN: usize = 8 + 68 + 32 + 33 + 1 + 8 + 1;
}

// ─── Context structs ──────────────────────────────────────────────────────────

#[derive(Accounts)]
#[instruction(case_id: String)]
pub struct InitializePool<'info> {
    #[account(
        init,
        payer = admin,
        space = PrizePool::LEN,
        seeds = [b"prize_pool", case_id.as_bytes()],
        bump
    )]
    pub prize_pool: Account<'info, PrizePool>,

    #[account(mut)]
    pub admin: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Donate<'info> {
    #[account(
        mut,
        seeds = [b"prize_pool", prize_pool.case_id.as_bytes()],
        bump = prize_pool.bump
    )]
    pub prize_pool: Account<'info, PrizePool>,

    #[account(mut)]
    pub donor: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct DeclareWinner<'info> {
    #[account(
        mut,
        seeds = [b"prize_pool", prize_pool.case_id.as_bytes()],
        bump = prize_pool.bump,
        has_one = admin
    )]
    pub prize_pool: Account<'info, PrizePool>,

    pub admin: Signer<'info>,
}

#[derive(Accounts)]
pub struct ClaimPrize<'info> {
    #[account(
        mut,
        seeds = [b"prize_pool", prize_pool.case_id.as_bytes()],
        bump = prize_pool.bump
    )]
    pub prize_pool: Account<'info, PrizePool>,

    #[account(mut)]
    pub winner: Signer<'info>,
}

// ─── Errors ───────────────────────────────────────────────────────────────────

#[error_code]
pub enum PrizePoolError {
    #[msg("Case is already marked as solved.")]
    AlreadySolved,

    #[msg("Case has not been solved yet.")]
    NotSolved,

    #[msg("Caller is not the declared winner.")]
    NotWinner,

    #[msg("Donation amount must be greater than zero.")]
    ZeroDonation,

    #[msg("Prize pool has no claimable lamports.")]
    EmptyPool,

    #[msg("case_id must be 64 characters or fewer.")]
    CaseIdTooLong,

    #[msg("Lamport arithmetic overflow.")]
    Overflow,
}

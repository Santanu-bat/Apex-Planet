// Gamification System for TechStore
// Adds points, badges, achievements, and rewards to enhance user engagement

class GamificationSystem {
    constructor() {
        this.userProfile = this.loadUserProfile();
        this.achievements = this.initializeAchievements();
        this.dailyChallenges = this.generateDailyChallenges();
        this.streaks = this.loadStreaks();
        this.initializeGamification();
    }

    loadUserProfile() {
        const defaultProfile = {
            level: 1,
            points: 0,
            totalSpent: 0,
            badges: [],
            achievements: [],
            visitStreak: 0,
            lastVisit: null,
            purchaseCount: 0,
            reviewCount: 0,
            referralCount: 0
        };
        
        return JSON.parse(localStorage.getItem('userProfile') || JSON.stringify(defaultProfile));
    }

    saveUserProfile() {
        localStorage.setItem('userProfile', JSON.stringify(this.userProfile));
    }

    loadStreaks() {
        return JSON.parse(localStorage.getItem('userStreaks') || '{}');
    }

    saveStreaks() {
        localStorage.setItem('userStreaks', JSON.stringify(this.streaks));
    }

    initializeAchievements() {
        return [
            {
                id: 'first_purchase',
                name: 'First Purchase',
                description: 'Make your first purchase',
                icon: 'fas fa-shopping-bag',
                points: 100,
                badge: 'Shopper',
                unlocked: false
            },
            {
                id: 'big_spender',
                name: 'Big Spender',
                description: 'Spend over $1000',
                icon: 'fas fa-gem',
                points: 500,
                badge: 'VIP',
                unlocked: false
            },
            {
                id: 'review_master',
                name: 'Review Master',
                description: 'Write 10 product reviews',
                icon: 'fas fa-star',
                points: 200,
                badge: 'Reviewer',
                unlocked: false
            },
            {
                id: 'loyal_customer',
                name: 'Loyal Customer',
                description: 'Visit the store 30 days in a row',
                icon: 'fas fa-heart',
                points: 300,
                badge: 'Loyal',
                unlocked: false
            },
            {
                id: 'tech_explorer',
                name: 'Tech Explorer',
                description: 'View products from all categories',
                icon: 'fas fa-compass',
                points: 150,
                badge: 'Explorer',
                unlocked: false
            },
            {
                id: 'social_butterfly',
                name: 'Social Butterfly',
                description: 'Share 5 products on social media',
                icon: 'fas fa-share-alt',
                points: 100,
                badge: 'Social',
                unlocked: false
            },
            {
                id: 'early_bird',
                name: 'Early Bird',
                description: 'Be among the first 100 users',
                icon: 'fas fa-clock',
                points: 250,
                badge: 'Pioneer',
                unlocked: false
            },
            {
                id: 'bargain_hunter',
                name: 'Bargain Hunter',
                description: 'Purchase 5 items on sale',
                icon: 'fas fa-tags',
                points: 150,
                badge: 'Hunter',
                unlocked: false
            }
        ];
    }

    generateDailyChallenges() {
        const challenges = [
            {
                id: 'daily_visit',
                name: 'Daily Visitor',
                description: 'Visit the store today',
                points: 10,
                completed: false,
                type: 'visit'
            },
            {
                id: 'product_view',
                name: 'Window Shopper',
                description: 'View 5 different products',
                points: 20,
                progress: 0,
                target: 5,
                completed: false,
                type: 'view'
            },
            {
                id: 'add_to_cart',
                name: 'Cart Filler',
                description: 'Add 3 items to your cart',
                points: 30,
                progress: 0,
                target: 3,
                completed: false,
                type: 'cart'
            },
            {
                id: 'use_search',
                name: 'Search Master',
                description: 'Use the search feature 3 times',
                points: 15,
                progress: 0,
                target: 3,
                completed: false,
                type: 'search'
            },
            {
                id: 'compare_products',
                name: 'Smart Shopper',
                description: 'Compare 2 products',
                points: 25,
                progress: 0,
                target: 2,
                completed: false,
                type: 'compare'
            }
        ];

        // Reset daily challenges if it's a new day
        const lastChallengeDate = localStorage.getItem('lastChallengeDate');
        const today = new Date().toDateString();
        
        if (lastChallengeDate !== today) {
            localStorage.setItem('lastChallengeDate', today);
            return challenges;
        }
        
        return JSON.parse(localStorage.getItem('dailyChallenges') || JSON.stringify(challenges));
    }

    saveDailyChallenges() {
        localStorage.setItem('dailyChallenges', JSON.stringify(this.dailyChallenges));
    }

    initializeGamification() {
        this.updateVisitStreak();
        this.createGamificationUI();
        this.checkDailyVisit();
        this.trackUserActions();
    }

    updateVisitStreak() {
        const today = new Date().toDateString();
        const lastVisit = this.userProfile.lastVisit;
        
        if (lastVisit) {
            const lastVisitDate = new Date(lastVisit).toDateString();
            const yesterday = new Date(Date.now() - 86400000).toDateString();
            
            if (lastVisitDate === yesterday) {
                this.userProfile.visitStreak++;
            } else if (lastVisitDate !== today) {
                this.userProfile.visitStreak = 1;
            }
        } else {
            this.userProfile.visitStreak = 1;
        }
        
        this.userProfile.lastVisit = Date.now();
        this.saveUserProfile();
    }

    createGamificationUI() {
        // Create gamification panel
        const gamificationPanel = document.createElement('div');
        gamificationPanel.id = 'gamification-panel';
        gamificationPanel.className = 'gamification-panel';
        gamificationPanel.innerHTML = this.generateGamificationHTML();
        
        // Add toggle button
        const toggleBtn = document.createElement('button');
        toggleBtn.id = 'gamification-toggle';
        toggleBtn.className = 'gamification-toggle';
        toggleBtn.innerHTML = `
            <i class="fas fa-trophy"></i>
            <span class="level-badge">${this.userProfile.level}</span>
        `;
        toggleBtn.onclick = () => this.toggleGamificationPanel();
        
        document.body.appendChild(gamificationPanel);
        document.body.appendChild(toggleBtn);
        
        // Add points display to navbar
        this.addPointsToNavbar();
    }

    generateGamificationHTML() {
        const levelProgress = this.calculateLevelProgress();
        
        return `
            <div class="gamification-header">
                <div class="user-level">
                    <div class="level-circle">
                        <span class="level-number">${this.userProfile.level}</span>
                    </div>
                    <div class="level-info">
                        <h3>Level ${this.userProfile.level}</h3>
                        <div class="level-progress">
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${levelProgress.percentage}%"></div>
                            </div>
                            <span class="progress-text">${levelProgress.current}/${levelProgress.needed} XP</span>
                        </div>
                    </div>
                </div>
                <button class="close-gamification" onclick="gamificationSystem.toggleGamificationPanel()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            <div class="gamification-content">
                <div class="stats-grid">
                    <div class="stat-card">
                        <i class="fas fa-coins"></i>
                        <div class="stat-info">
                            <span class="stat-value">${this.userProfile.points}</span>
                            <span class="stat-label">Points</span>
                        </div>
                    </div>
                    <div class="stat-card">
                        <i class="fas fa-fire"></i>
                        <div class="stat-info">
                            <span class="stat-value">${this.userProfile.visitStreak}</span>
                            <span class="stat-label">Day Streak</span>
                        </div>
                    </div>
                    <div class="stat-card">
                        <i class="fas fa-medal"></i>
                        <div class="stat-info">
                            <span class="stat-value">${this.userProfile.badges.length}</span>
                            <span class="stat-label">Badges</span>
                        </div>
                    </div>
                </div>
                
                <div class="challenges-section">
                    <h4><i class="fas fa-target"></i> Daily Challenges</h4>
                    <div class="challenges-list">
                        ${this.generateChallengesHTML()}
                    </div>
                </div>
                
                <div class="achievements-section">
                    <h4><i class="fas fa-trophy"></i> Achievements</h4>
                    <div class="achievements-grid">
                        ${this.generateAchievementsHTML()}
                    </div>
                </div>
                
                <div class="rewards-section">
                    <h4><i class="fas fa-gift"></i> Rewards</h4>
                    <div class="rewards-list">
                        ${this.generateRewardsHTML()}
                    </div>
                </div>
            </div>
        `;
    }

    generateChallengesHTML() {
        return this.dailyChallenges.map(challenge => {
            const progressBar = challenge.target ? 
                `<div class="challenge-progress">
                    <div class="progress-bar mini">
                        <div class="progress-fill" style="width: ${(challenge.progress / challenge.target) * 100}%"></div>
                    </div>
                    <span>${challenge.progress}/${challenge.target}</span>
                </div>` : '';
            
            return `
                <div class="challenge-item ${challenge.completed ? 'completed' : ''}">
                    <div class="challenge-info">
                        <h5>${challenge.name}</h5>
                        <p>${challenge.description}</p>
                        ${progressBar}
                    </div>
                    <div class="challenge-reward">
                        <span class="points">+${challenge.points} XP</span>
                        ${challenge.completed ? '<i class="fas fa-check-circle"></i>' : ''}
                    </div>
                </div>
            `;
        }).join('');
    }

    generateAchievementsHTML() {
        return this.achievements.map(achievement => {
            const isUnlocked = this.userProfile.achievements.includes(achievement.id);
            
            return `
                <div class="achievement-item ${isUnlocked ? 'unlocked' : 'locked'}">
                    <div class="achievement-icon">
                        <i class="${achievement.icon}"></i>
                    </div>
                    <div class="achievement-info">
                        <h5>${achievement.name}</h5>
                        <p>${achievement.description}</p>
                        <span class="achievement-points">+${achievement.points} XP</span>
                    </div>
                    ${isUnlocked ? '<div class="achievement-badge">Unlocked!</div>' : ''}
                </div>
            `;
        }).join('');
    }

    generateRewardsHTML() {
        const rewards = [
            { name: '5% Discount', cost: 500, description: 'Get 5% off your next purchase', available: this.userProfile.points >= 500 },
            { name: '10% Discount', cost: 1000, description: 'Get 10% off your next purchase', available: this.userProfile.points >= 1000 },
            { name: 'Free Shipping', cost: 200, description: 'Free shipping on your next order', available: this.userProfile.points >= 200 },
            { name: 'Priority Support', cost: 300, description: '24/7 priority customer support', available: this.userProfile.points >= 300 },
            { name: 'Early Access', cost: 750, description: 'Early access to new products', available: this.userProfile.points >= 750 }
        ];
        
        return rewards.map(reward => `
            <div class="reward-item ${reward.available ? 'available' : 'unavailable'}">
                <div class="reward-info">
                    <h5>${reward.name}</h5>
                    <p>${reward.description}</p>
                </div>
                <div class="reward-cost">
                    <span class="cost">${reward.cost} points</span>
                    <button class="btn btn-sm ${reward.available ? 'btn-primary' : 'btn-disabled'}" 
                            ${reward.available ? `onclick="gamificationSystem.redeemReward('${reward.name}', ${reward.cost})"` : 'disabled'}>
                        ${reward.available ? 'Redeem' : 'Locked'}
                    </button>
                </div>
            </div>
        `).join('');
    }

    addPointsToNavbar() {
        const navActions = document.querySelector('.nav-actions');
        if (navActions) {
            const pointsDisplay = document.createElement('div');
            pointsDisplay.className = 'points-display';
            pointsDisplay.innerHTML = `
                <i class="fas fa-coins"></i>
                <span id="points-count">${this.userProfile.points}</span>
            `;
            navActions.insertBefore(pointsDisplay, navActions.firstChild);
        }
    }

    toggleGamificationPanel() {
        const panel = document.getElementById('gamification-panel');
        panel.classList.toggle('active');
        
        if (panel.classList.contains('active')) {
            // Refresh the content
            panel.innerHTML = this.generateGamificationHTML();
        }
    }

    calculateLevelProgress() {
        const baseXP = 100;
        const xpForCurrentLevel = baseXP * this.userProfile.level;
        const xpForNextLevel = baseXP * (this.userProfile.level + 1);
        const currentXP = this.userProfile.points % xpForNextLevel;
        
        return {
            current: currentXP,
            needed: xpForNextLevel,
            percentage: (currentXP / xpForNextLevel) * 100
        };
    }

    awardPoints(points, reason) {
        this.userProfile.points += points;
        this.checkLevelUp();
        this.updatePointsDisplay();
        this.saveUserProfile();
        
        this.showPointsNotification(points, reason);
    }

    showPointsNotification(points, reason) {
        const notification = document.createElement('div');
        notification.className = 'points-notification';
        notification.innerHTML = `
            <div class="points-earned">
                <i class="fas fa-coins"></i>
                +${points} XP
            </div>
            <div class="points-reason">${reason}</div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    checkLevelUp() {
        const baseXP = 100;
        const newLevel = Math.floor(this.userProfile.points / baseXP) + 1;
        
        if (newLevel > this.userProfile.level) {
            this.userProfile.level = newLevel;
            this.showLevelUpNotification(newLevel);
            this.updateLevelDisplay();
        }
    }

    showLevelUpNotification(level) {
        const notification = document.createElement('div');
        notification.className = 'level-up-notification';
        notification.innerHTML = `
            <div class="level-up-content">
                <i class="fas fa-trophy"></i>
                <h3>Level Up!</h3>
                <p>You've reached Level ${level}</p>
                <div class="level-up-rewards">
                    <span>+50 Bonus Points</span>
                </div>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 500);
        }, 4000);
        
        // Award bonus points for leveling up
        this.userProfile.points += 50;
    }

    updatePointsDisplay() {
        const pointsCount = document.getElementById('points-count');
        if (pointsCount) {
            pointsCount.textContent = this.userProfile.points;
            pointsCount.parentElement.classList.add('points-updated');
            setTimeout(() => {
                pointsCount.parentElement.classList.remove('points-updated');
            }, 1000);
        }
    }

    updateLevelDisplay() {
        const levelBadge = document.querySelector('.level-badge');
        if (levelBadge) {
            levelBadge.textContent = this.userProfile.level;
        }
    }

    trackUserActions() {
        // Track product views
        document.addEventListener('click', (e) => {
            if (e.target.closest('.product-card')) {
                this.updateChallenge('product_view');
                this.awardPoints(2, 'Viewed product');
            }
            
            if (e.target.closest('.add-to-cart')) {
                this.updateChallenge('add_to_cart');
                this.awardPoints(5, 'Added to cart');
            }
        });
        
        // Track search usage
        const searchInput = document.getElementById('product-search');
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                this.updateChallenge('use_search');
                this.awardPoints(1, 'Used search');
            });
        }
        
        // Track comparison usage
        document.addEventListener('click', (e) => {
            if (e.target.closest('.compare-btn')) {
                this.updateChallenge('compare_products');
                this.awardPoints(3, 'Compared products');
            }
        });
    }

    updateChallenge(challengeType) {
        const challenge = this.dailyChallenges.find(c => c.type === challengeType);
        if (challenge && !challenge.completed) {
            if (challenge.target) {
                challenge.progress = Math.min(challenge.progress + 1, challenge.target);
                if (challenge.progress >= challenge.target) {
                    this.completeChallenge(challenge);
                }
            } else {
                this.completeChallenge(challenge);
            }
            this.saveDailyChallenges();
        }
    }

    completeChallenge(challenge) {
        challenge.completed = true;
        this.awardPoints(challenge.points, `Completed: ${challenge.name}`);
        this.showChallengeCompleteNotification(challenge);
    }

    showChallengeCompleteNotification(challenge) {
        const notification = document.createElement('div');
        notification.className = 'challenge-complete-notification';
        notification.innerHTML = `
            <div class="challenge-complete-content">
                <i class="fas fa-check-circle"></i>
                <h4>Challenge Complete!</h4>
                <p>${challenge.name}</p>
                <span class="challenge-points">+${challenge.points} XP</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    checkDailyVisit() {
        const visitChallenge = this.dailyChallenges.find(c => c.id === 'daily_visit');
        if (visitChallenge && !visitChallenge.completed) {
            this.completeChallenge(visitChallenge);
        }
    }

    unlockAchievement(achievementId) {
        if (!this.userProfile.achievements.includes(achievementId)) {
            const achievement = this.achievements.find(a => a.id === achievementId);
            if (achievement) {
                this.userProfile.achievements.push(achievementId);
                this.userProfile.badges.push(achievement.badge);
                this.awardPoints(achievement.points, `Achievement: ${achievement.name}`);
                this.showAchievementNotification(achievement);
                this.saveUserProfile();
            }
        }
    }

    showAchievementNotification(achievement) {
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.innerHTML = `
            <div class="achievement-content">
                <i class="${achievement.icon}"></i>
                <div class="achievement-text">
                    <h4>Achievement Unlocked!</h4>
                    <p>${achievement.name}</p>
                    <span class="achievement-badge-earned">${achievement.badge} Badge Earned</span>
                </div>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 500);
        }, 4000);
    }

    redeemReward(rewardName, cost) {
        if (this.userProfile.points >= cost) {
            this.userProfile.points -= cost;
            this.updatePointsDisplay();
            this.saveUserProfile();
            
            showNotification(`${rewardName} redeemed successfully!`, 'success');
            
            // Refresh the gamification panel
            const panel = document.getElementById('gamification-panel');
            if (panel.classList.contains('active')) {
                panel.innerHTML = this.generateGamificationHTML();
            }
        }
    }

    // Check achievements based on user actions
    checkAchievements() {
        // Check purchase-based achievements
        if (this.userProfile.purchaseCount >= 1) {
            this.unlockAchievement('first_purchase');
        }
        
        if (this.userProfile.totalSpent >= 1000) {
            this.unlockAchievement('big_spender');
        }
        
        if (this.userProfile.reviewCount >= 10) {
            this.unlockAchievement('review_master');
        }
        
        if (this.userProfile.visitStreak >= 30) {
            this.unlockAchievement('loyal_customer');
        }
        
        // Check if user has viewed products from all categories
        const viewedCategories = JSON.parse(localStorage.getItem('viewedCategories') || '[]');
        if (viewedCategories.length >= 3) {
            this.unlockAchievement('tech_explorer');
        }
        
        // Check social sharing
        const shareCount = JSON.parse(localStorage.getItem('shareCount') || '0');
        if (shareCount >= 5) {
            this.unlockAchievement('social_butterfly');
        }
    }

    // Method to be called when user makes a purchase
    onPurchase(amount) {
        this.userProfile.purchaseCount++;
        this.userProfile.totalSpent += amount;
        this.awardPoints(Math.floor(amount / 10), 'Purchase made');
        this.checkAchievements();
        this.saveUserProfile();
    }

    // Method to be called when user writes a review
    onReview() {
        this.userProfile.reviewCount++;
        this.awardPoints(25, 'Product review');
        this.checkAchievements();
        this.saveUserProfile();
    }

    // Method to be called when user shares a product
    onShare() {
        let shareCount = JSON.parse(localStorage.getItem('shareCount') || '0');
        shareCount++;
        localStorage.setItem('shareCount', shareCount);
        this.awardPoints(10, 'Product shared');
        this.checkAchievements();
    }
}

// Initialize gamification system
const gamificationSystem = new GamificationSystem();

// Export for global access
window.gamificationSystem = gamificationSystem;

console.log('🎮 Gamification System Loaded: Points, Badges, Achievements, and Daily Challenges!');
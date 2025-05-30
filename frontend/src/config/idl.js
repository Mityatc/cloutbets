export const IDL = {
    "version": "0.1.0",
    "name": "social_bet",
    "address": "6smwNoAad1NCL22uaM6cXgq8W2CH8EDRunhbxfGXgq17",
    "instructions": [
        {
            "name": "initialize",
            "accounts": [
                {
                    "name": "platformConfig",
                    "isMut": true,
                    "isSigner": false
                },
                {
                    "name": "authority",
                    "isMut": true,
                    "isSigner": true
                },
                {
                    "name": "platformWallet",
                    "isMut": false,
                    "isSigner": false
                },
                {
                    "name": "systemProgram",
                    "isMut": false,
                    "isSigner": false
                }
            ],
            "args": []
        },
        {
            "name": "createPool",
            "accounts": [
                {
                    "name": "creator",
                    "isMut": true,
                    "isSigner": true
                },
                {
                    "name": "pool",
                    "isMut": true,
                    "isSigner": false
                },
                {
                    "name": "systemProgram",
                    "isMut": false,
                    "isSigner": false
                }
            ],
            "args": [
                {
                    "name": "postUrl",
                    "type": "string"
                },
                {
                    "name": "platform",
                    "type": {
                        "defined": "Platform"
                    }
                },
                {
                    "name": "metricType",
                    "type": {
                        "defined": "MetricType"
                    }
                },
                {
                    "name": "targetValue",
                    "type": "u64"
                },
                {
                    "name": "endTime",
                    "type": "i64"
                },
                {
                    "name": "nonce",
                    "type": "u8"
                }
            ]
        },
        {
            "name": "placeBet",
            "accounts": [
                {
                    "name": "bettor",
                    "isMut": true,
                    "isSigner": true
                },
                {
                    "name": "pool",
                    "isMut": true,
                    "isSigner": false
                },
                {
                    "name": "systemProgram",
                    "isMut": false,
                    "isSigner": false
                }
            ],
            "args": [
                {
                    "name": "amount",
                    "type": "u64"
                },
                {
                    "name": "isFor",
                    "type": "bool"
                }
            ]
        }
    ],
    "accounts": [
        {
            "name": "Pool",
            "type": {
                "kind": "struct",
                "fields": [
                    {
                        "name": "creator",
                        "type": "publicKey"
                    },
                    {
                        "name": "postUrl",
                        "type": "string"
                    },
                    {
                        "name": "platform",
                        "type": {
                            "defined": "Platform"
                        }
                    },
                    {
                        "name": "metricType",
                        "type": {
                            "defined": "MetricType"
                        }
                    },
                    {
                        "name": "targetValue",
                        "type": "u64"
                    },
                    {
                        "name": "endTime",
                        "type": "i64"
                    },
                    {
                        "name": "isActive",
                        "type": "bool"
                    },
                    {
                        "name": "totalAmount",
                        "type": "u64"
                    },
                    {
                        "name": "forAmount",
                        "type": "u64"
                    },
                    {
                        "name": "againstAmount",
                        "type": "u64"
                    },
                    {
                        "name": "forBettors",
                        "type": {
                            "vec": "publicKey"
                        }
                    },
                    {
                        "name": "againstBettors",
                        "type": {
                            "vec": "publicKey"
                        }
                    },
                    {
                        "name": "finalMetricValue",
                        "type": "u64"
                    },
                    {
                        "name": "likes",
                        "type": "u64"
                    },
                    {
                        "name": "creatorLiked",
                        "type": "bool"
                    },
                    {
                        "name": "createdAt",
                        "type": "i64"
                    },
                    {
                        "name": "uniqueId",
                        "type": "u64"
                    }
                ]
            }
        }
    ],
    "types": [
        {
            "name": "Platform",
            "type": {
                "kind": "enum",
                "variants": [
                    {
                        "name": "Twitter"
                    },
                    {
                        "name": "YouTube"
                    },
                    {
                        "name": "Reddit"
                    },
                    {
                        "name": "Spotify"
                    },
                    {
                        "name": "AppleMusic"
                    }
                ]
            }
        },
        {
            "name": "MetricType",
            "type": {
                "kind": "enum",
                "variants": [
                    {
                        "name": "Likes"
                    },
                    {
                        "name": "Comments"
                    },
                    {
                        "name": "Views"
                    },
                    {
                        "name": "Upvotes"
                    }
                ]
            }
        }
    ],
    "errors": [
        {
            "code": 6000,
            "name": "InvalidPostUrl",
            "msg": "Invalid social media post URL"
        },
        {
            "code": 6001,
            "name": "InvalidAmount",
            "msg": "Invalid prediction amount"
        },
        {
            "code": 6002,
            "name": "MarketExists",
            "msg": "Prediction market already exists"
        },
        {
            "code": 6003,
            "name": "MarketNotFound",
            "msg": "Prediction market not found"
        },
        {
            "code": 6004,
            "name": "PoolInactive",
            "msg": "Pool is not active"
        },
        {
            "code": 6005,
            "name": "PoolEnded",
            "msg": "Pool has ended"
        },
        {
            "code": 6006,
            "name": "PoolNotEnded",
            "msg": "Pool has not ended yet"
        },
        {
            "code": 6007,
            "name": "InvalidPlatform",
            "msg": "Invalid platform for this operation"
        },
        {
            "code": 6008,
            "name": "CreatorCannotLike",
            "msg": "Creator cannot like their own pool"
        },
        {
            "code": 6009,
            "name": "BetAmountTooLow",
            "msg": "Bet amount is below minimum required"
        },
        {
            "code": 6010,
            "name": "InvalidClaimAccount",
            "msg": "Invalid claim account"
        },
        {
            "code": 6011,
            "name": "AlreadyClaimed",
            "msg": "Winnings already claimed"
        },
        {
            "code": 6012,
            "name": "Unauthorized",
            "msg": "Unauthorized"
        }
    ],
    "metadata": {
        "address": "ExJ7neXeB2DYESPz94b26dPksQt1DiGtSWLS7XFwkE5q"
    }
}; 
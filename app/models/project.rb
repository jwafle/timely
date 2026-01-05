class Project < ApplicationRecord
  has_many :activities, dependent: :nullify
  validates :name, presence: true
  validates :color, presence: true, format: { with: /\A#[0-9A-Fa-f]{6}\z/, message: "must be a valid hex color (e.g., #FF6B35)" }
end

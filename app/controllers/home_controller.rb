class HomeController < ApplicationController
  def index
    @projects = Project.all.order(name: :asc)
    @active_activity = Activity.where(end_time: nil).last
  end
end
